<?php
/**
 * Plugin Name: Milo Haltestellenansage – Protokoll
 * Description: Nimmt von den Bus-Tablets auf, wann welche Haltestellenansage lief und ob sie bis zum Ende abgespielt wurde. Der Admin-Bereich der App (milo-reisen.github.io/haltestellenansage) zeigt die Liste an. Einträge werden nach 6 Monaten gelöscht.
 * Version: 1.0.0
 * Author: Milo Reisen
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 * Text Domain: milo-hsa
 */

if (!defined('ABSPATH')) exit;

/* Schlüssel, mit dem die Tablets senden. Er steht auch in der App (öffentlich) und hält nur fremde Zugriffe ab.
 * Lesen darf nur, wer den Lese-Schlüssel kennt (Einstellungen → Haltestellenansage). */
const MILO_HSA_SENDE_SCHLUESSEL = 'hsa-Rlb4b9bHn0KBiwbEG24-L0gQ';
const MILO_HSA_AUFBEWAHRUNG_TAGE = 183;   // rund 6 Monate
const MILO_HSA_DB_VERSION = '1';

function milo_hsa_tabelle() {
    global $wpdb;
    return $wpdb->prefix . 'milo_hsa_fahrten';
}

/* ---------- Einrichten ---------- */
function milo_hsa_einrichten() {
    global $wpdb;
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $t = milo_hsa_tabelle();
    $zs = $wpdb->get_charset_collate();
    dbDelta("CREATE TABLE $t (
        id varchar(40) NOT NULL,
        geraet_id varchar(40) NOT NULL DEFAULT '',
        geraet_name varchar(80) NOT NULL DEFAULT '',
        fahrplan varchar(80) NOT NULL DEFAULT '',
        linie varchar(20) NOT NULL DEFAULT '',
        titel varchar(160) NOT NULL DEFAULT '',
        start_halt varchar(80) NOT NULL DEFAULT '',
        ziel varchar(80) NOT NULL DEFAULT '',
        beginn datetime NOT NULL,
        ende datetime NULL,
        status varchar(20) NOT NULL DEFAULT '',
        angesagt smallint NOT NULL DEFAULT 0,
        gesamt smallint NOT NULL DEFAULT 0,
        ansagen longtext NULL,
        geaendert datetime NOT NULL,
        PRIMARY KEY  (id),
        KEY beginn (beginn)
    ) $zs;");
    update_option('milo_hsa_db_version', MILO_HSA_DB_VERSION);
    if (!get_option('milo_hsa_lese_schluessel')) update_option('milo_hsa_lese_schluessel', milo_hsa_neuer_schluessel(), false);
    if (!wp_next_scheduled('milo_hsa_aufraeumen')) wp_schedule_event(time() + 3600, 'daily', 'milo_hsa_aufraeumen');
}
register_activation_hook(__FILE__, 'milo_hsa_einrichten');

register_deactivation_hook(__FILE__, function () {
    wp_clear_scheduled_hook('milo_hsa_aufraeumen');
});

add_action('plugins_loaded', function () {
    if (get_option('milo_hsa_db_version') !== MILO_HSA_DB_VERSION) milo_hsa_einrichten();
});

function milo_hsa_neuer_schluessel() {
    return 'lese-' . wp_generate_password(32, false, false);
}

/* Alte Einträge löschen (täglich) */
add_action('milo_hsa_aufraeumen', function () {
    global $wpdb;
    $grenze = gmdate('Y-m-d H:i:s', time() - MILO_HSA_AUFBEWAHRUNG_TAGE * DAY_IN_SECONDS);
    $wpdb->query($wpdb->prepare('DELETE FROM ' . milo_hsa_tabelle() . ' WHERE beginn < %s', $grenze));
});

/* ---------- Hilfen ---------- */
function milo_hsa_text($wert, $laenge) {
    return mb_substr(sanitize_text_field((string) $wert), 0, $laenge);
}
/* ISO-Zeit (z. B. 2026-12-07T16:53:00.000Z) → 'Y-m-d H:i:s' in UTC; null, wenn leer oder ungültig */
function milo_hsa_zeit($wert) {
    if (!$wert) return null;
    $ts = strtotime((string) $wert);
    if (!$ts || $ts < 1700000000 || $ts > time() + 86400) return null;
    return gmdate('Y-m-d H:i:s', $ts);
}
function milo_hsa_iso($sql) {
    return $sql ? gmdate('Y-m-d\TH:i:s\Z', strtotime($sql . ' UTC')) : null;
}
/* Die Tablets senden „text/plain“ (kein Vorab-Abruf durch den Browser nötig) – darum selbst auslesen */
function milo_hsa_daten(WP_REST_Request $anfrage) {
    $d = json_decode($anfrage->get_body(), true);
    return is_array($d) ? $d : [];
}

/* ---------- Schnittstelle ---------- */
add_action('rest_api_init', function () {
    // Tablet meldet eine Fahrt (neu oder aktualisiert – gleiche id überschreibt)
    register_rest_route('milo-hsa/v1', '/fahrt', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $anfrage) {
            global $wpdb;
            $d = milo_hsa_daten($anfrage);
            if (!hash_equals(MILO_HSA_SENDE_SCHLUESSEL, (string) ($d['schluessel'] ?? ''))) {
                return new WP_REST_Response(['ok' => false, 'fehler' => 'schluessel'], 403);
            }
            $id = preg_replace('/[^A-Za-z0-9_-]/', '', (string) ($d['id'] ?? ''));
            $beginn = milo_hsa_zeit($d['beginn'] ?? '');
            if (strlen($id) < 8 || !$beginn) return new WP_REST_Response(['ok' => false, 'fehler' => 'daten'], 400);

            $ansagen = [];
            foreach (array_slice(is_array($d['ansagen'] ?? null) ? $d['ansagen'] : [], 0, 300) as $a) {
                if (!is_array($a)) continue;
                $ansagen[] = [
                    'art' => milo_hsa_text($a['art'] ?? '', 20),
                    'name' => milo_hsa_text($a['name'] ?? '', 80),
                    'von' => milo_hsa_iso(milo_hsa_zeit($a['von'] ?? '')),
                    'bis' => milo_hsa_iso(milo_hsa_zeit($a['bis'] ?? '')),
                    'komplett' => isset($a['komplett']) ? (bool) $a['komplett'] : null,
                    'computer' => !empty($a['computer']),
                ];
            }
            $status = in_array($d['status'] ?? '', ['laeuft', 'komplett', 'abgebrochen', 'unterbrochen'], true) ? $d['status'] : 'laeuft';
            $wpdb->replace(milo_hsa_tabelle(), [
                'id' => $id,
                'geraet_id' => milo_hsa_text($d['geraet_id'] ?? '', 40),
                'geraet_name' => milo_hsa_text($d['geraet_name'] ?? '', 80),
                'fahrplan' => milo_hsa_text($d['fahrplan'] ?? '', 80),
                'linie' => milo_hsa_text($d['linie'] ?? '', 20),
                'titel' => milo_hsa_text($d['titel'] ?? '', 160),
                'start_halt' => milo_hsa_text($d['start_halt'] ?? '', 80),
                'ziel' => milo_hsa_text($d['ziel'] ?? '', 80),
                'beginn' => $beginn,
                'ende' => milo_hsa_zeit($d['ende'] ?? ''),
                'status' => $status,
                'angesagt' => max(0, min(999, (int) ($d['angesagt'] ?? 0))),
                'gesamt' => max(0, min(999, (int) ($d['gesamt'] ?? 0))),
                'ansagen' => wp_json_encode($ansagen),
                'geaendert' => current_time('mysql', true),
            ], ['%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%d', '%d', '%s', '%s']);
            return ['ok' => true];
        },
    ]);

    // Admin liest die Fahrten eines Zeitraums
    register_rest_route('milo-hsa/v1', '/fahrten', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $anfrage) {
            global $wpdb;
            $d = milo_hsa_daten($anfrage);
            $soll = (string) get_option('milo_hsa_lese_schluessel', '');
            if ($soll === '' || !hash_equals($soll, (string) ($d['schluessel'] ?? ''))) {
                return new WP_REST_Response(['ok' => false, 'fehler' => 'schluessel'], 403);
            }
            $von = milo_hsa_zeit($d['von'] ?? '') ?: gmdate('Y-m-d H:i:s', time() - 7 * DAY_IN_SECONDS);
            $bis = milo_hsa_zeit($d['bis'] ?? '') ?: gmdate('Y-m-d H:i:s', time() + 3600);
            $zeilen = $wpdb->get_results($wpdb->prepare(
                'SELECT * FROM ' . milo_hsa_tabelle() . ' WHERE beginn >= %s AND beginn < %s ORDER BY beginn DESC LIMIT 1000',
                $von, $bis
            ), ARRAY_A);
            $fahrten = array_map(function ($z) {
                return [
                    'id' => $z['id'], 'geraet_id' => $z['geraet_id'], 'geraet_name' => $z['geraet_name'],
                    'fahrplan' => $z['fahrplan'], 'linie' => $z['linie'], 'titel' => $z['titel'],
                    'start_halt' => $z['start_halt'], 'ziel' => $z['ziel'],
                    'beginn' => milo_hsa_iso($z['beginn']), 'ende' => milo_hsa_iso($z['ende']),
                    'status' => $z['status'], 'angesagt' => (int) $z['angesagt'], 'gesamt' => (int) $z['gesamt'],
                    'ansagen' => json_decode($z['ansagen'] ?: '[]', true),
                    'geaendert' => milo_hsa_iso($z['geaendert']),
                ];
            }, $zeilen ?: []);
            return ['ok' => true, 'fahrten' => $fahrten];
        },
    ]);
});

/* ---------- Einstellungsseite: Lese-Schlüssel für den Admin-Bereich der App ---------- */
add_action('admin_menu', function () {
    add_options_page('Haltestellenansage', 'Haltestellenansage', 'manage_options', 'milo-hsa', 'milo_hsa_seite');
});

function milo_hsa_seite() {
    if (!current_user_can('manage_options')) return;
    global $wpdb;
    if (isset($_POST['milo_hsa_neu']) && check_admin_referer('milo_hsa_neu')) {
        update_option('milo_hsa_lese_schluessel', milo_hsa_neuer_schluessel(), false);
        echo '<div class="notice notice-success"><p>Neuer Schlüssel erzeugt. Den alten Schlüssel kann jetzt niemand mehr benutzen.</p></div>';
    }
    $schluessel = get_option('milo_hsa_lese_schluessel', '');
    $anzahl = (int) $wpdb->get_var('SELECT COUNT(*) FROM ' . milo_hsa_tabelle());
    ?>
    <div class="wrap">
        <h1>Haltestellenansage – Protokoll</h1>
        <p>Die Bus-Tablets melden hierher, wann welche Haltestellenansage lief und ob sie bis zum Ende abgespielt wurde.
           Ansehen kannst du die Liste in der App unter <strong>Verwaltung → Protokoll</strong>.</p>
        <h2>Schlüssel für den Admin-Bereich</h2>
        <p>Diesen Schlüssel einmal in der App unter <em>Verwaltung → Protokoll</em> einfügen. Er bleibt dort nur auf dem Gerät gespeichert.</p>
        <p><input type="text" readonly value="<?php echo esc_attr($schluessel); ?>" style="width:32em;font-family:monospace" onclick="this.select()"></p>
        <form method="post">
            <?php wp_nonce_field('milo_hsa_neu'); ?>
            <p><button class="button" name="milo_hsa_neu" value="1" onclick="return confirm('Neuen Schlüssel erzeugen? Der alte gilt danach nicht mehr.')">Neuen Schlüssel erzeugen</button></p>
        </form>
        <h2>Gespeichert</h2>
        <p><?php echo esc_html(number_format_i18n($anzahl)); ?> Fahrten. Einträge werden nach <?php echo (int) MILO_HSA_AUFBEWAHRUNG_TAGE; ?> Tagen (rund 6 Monaten) automatisch gelöscht.</p>
    </div>
    <?php
}
