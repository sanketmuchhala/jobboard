// PostHog product and web analytics, loaded by every page. The token is a public, write-only project token.
// Runs only on the live site, so forks, previews and local copies never send events to this project.
(function () {
  if (!/^(www\.)?jobsboard\.dev$/.test(location.hostname)) return;

  // Search text is typed by visitors and lives in the URL (?q=...): remove it from every URL we send.
  function clean(value) {
    if (typeof value === "string") {
      if (!/^https?:\/\/[^\s]*[?&]q=/.test(value)) return value;
      try {
        var url = new URL(value);
        url.searchParams.delete("q");
        return url.href;
      } catch (e) { return value.split("?")[0]; }
    }
    if (Array.isArray(value)) return value.map(clean);
    if (value && Object.prototype.toString.call(value) === "[object Object]") {
      return Object.fromEntries(Object.entries(value).map(function (kv) { return [kv[0], clean(kv[1])]; }));
    }
    return value;
  }

  // PostHog's standard loader, unmodified. It fetches the library asynchronously; if blocked, nothing breaks.
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  window.posthog.init("phc_m4MXgxyAQBuyXbS5PjVjqtXRKCgmUZ8AiBtPMV3zpcCv", {
    api_host: "https://us.i.posthog.com",
    defaults: "2026-08-30",
    before_send: function (event) {
      if (!event) return event;
      ["properties", "$set", "$set_once"].forEach(function (key) {
        if (event[key]) event[key] = clean(event[key]);
      });
      return event;
    },
  });
})();
