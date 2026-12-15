/* PostHog, production only. No cookies (cookieless_mode: always). No session replay.
   Founders opt out with ?notrack=1. That flag is stored in localStorage and the
   library is not loaded again. ?notrack=0 clears it. Cookieless mode does not
   persist PostHog's own opt-out, so the flag is what keeps the script off. */
(function () {
  var KEY = "tz-notrack";
  var TOKEN = "phc_BTer2xmL3uuXm4UXmoFCXp3QnLjuNaZxjrJeizaqixiy";
  var query = null;
  try { query = new URLSearchParams(location.search).get("notrack"); } catch (err) {}

  function flagged(next) {
    try {
      if (next === "1") localStorage.setItem(KEY, "1");
      else if (next === "0") localStorage.removeItem(KEY);
      return localStorage.getItem(KEY) === "1";
    } catch (err) {
      return next === "1";
    }
  }

  function consent(out) {
    var ph = window.posthog;
    if (!ph) return;
    if (out && typeof ph.opt_out_capturing === "function") ph.opt_out_capturing();
    else if (!out && typeof ph.opt_in_capturing === "function") ph.opt_in_capturing();
  }

  if (query === "1" || query === "0") flagged(query);
  if (query === "1") consent(true);
  else if (query === "0") consent(false);

  if (flagged()) return;

  var host = String(location.hostname || "").toLowerCase();
  if (host !== "twinzlab.online" && host !== "www.twinzlab.online") return;
  if (window.posthog && window.posthog.__SV) return;

  var posthog = window.posthog = [];
  posthog._i = [];
  posthog.init = function (token, config, name) {
    function stub(target, method) {
      var parts = method.split(".");
      if (parts.length === 2) { target = target[parts[0]]; method = parts[1]; }
      target[method] = function () {
        target.push([method].concat([].slice.call(arguments, 0)));
      };
    }
    var script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = String(config.api_host).replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js";
    var first = document.getElementsByTagName("script")[0];
    if (first && first.parentNode) first.parentNode.insertBefore(script, first);
    else document.head.appendChild(script);
    var instance = name ? (posthog[name] = []) : posthog;
    if (!name) name = "posthog";
    instance.people = instance.people || [];
    instance.toString = function (people) {
      var label = name === "posthog" ? "posthog" : "posthog." + name;
      return people ? label : label + " (stub)";
    };
    instance.people.toString = function () { return instance.toString(1) + ".people (stub)"; };
    var methods = "init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug getPageViewId".split(" ");
    for (var i = 0; i < methods.length; i++) stub(instance, methods[i]);
    posthog._i.push([token, config, name]);
  };
  posthog.__SV = 1;
  posthog.init(TOKEN, {
    api_host: "https://eu.i.posthog.com",
    ui_host: "https://eu.posthog.com",
    cookieless_mode: "always",
    capture_pageview: "history_change",
    autocapture: true,
    disable_session_recording: true,
    person_profiles: "identified_only",
    loaded: function (ph) {
      if (query === "0" && ph && typeof ph.opt_in_capturing === "function") ph.opt_in_capturing();
    }
  });
})();
