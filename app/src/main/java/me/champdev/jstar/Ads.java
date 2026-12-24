package me.champdev.jstar;

/** The app's own ad "DNS": hosts here never resolve. Short on purpose, only what Hotstar pages load. */
final class Ads {
    private static final String[] HOSTS = {
        "doubleclick.net", "googlesyndication.com", "googleadservices.com", "googletagmanager.com", "google-analytics.com",
        "analytics.google.com", "bat.bing.com", "connect.facebook.net", "facebook.com", "ads-twitter.com", "quora.com",
        "scorecardresearch.com", "tremorhub.com", "adsrvr.org", "doubleverify.com", "dv.tech", "coralogix.com", "adnxs.com"
    };

    static boolean blocked(String host) {
        if (host == null) return false;
        String h = host.toLowerCase(java.util.Locale.ROOT);
        if (h.contains("hesads")) return true;
        for (String s : HOSTS) if (h.equals(s) || h.endsWith("." + s)) return true;
        return false;
    }
}
