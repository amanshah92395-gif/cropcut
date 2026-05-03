import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import ProfileTypes "types/profiles";
import ProjectTypes "types/projects";
import TemplateTypes "types/templates";
import ExportTypes "types/exports";
import ProfilesApi "mixins/profiles-api";
import ProjectsApi "mixins/projects-api";
import TemplatesApi "mixins/templates-api";
import AiApi "mixins/ai-api";
import ExportsApi "mixins/exports-api";
import Time "mo:core/Time";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  let profiles = Map.empty<Principal, ProfileTypes.UserProfile>();
  let projects = Map.empty<Text, ProjectTypes.Project>();
  let templates = Map.empty<Text, TemplateTypes.Template>();
  let exports = Map.empty<Text, ExportTypes.ExportRecord>();

  // Seed sample templates on first deploy
  do {
    let now = Time.now();
    let seeds : [(Text, Text, Text, Text, [Text])] = [
      ("tpl-intro",   "Intro Opener",    "intro",    "{\"effect\":\"fade-in\",\"duration\":3}",    ["intro",   "opener"]),
      ("tpl-outro",   "Outro Credits",   "outro",    "{\"effect\":\"fade-out\",\"duration\":4}",   ["outro",   "credits"]),
      ("tpl-travel",  "Travel Vlog",     "travel",   "{\"color\":\"warm\",\"speed\":1.2}",         ["travel",  "vlog"]),
      ("tpl-tutorial","How-To Tutorial", "tutorial", "{\"text\":\"step-by-step\",\"overlay\":true}", ["tutorial","how-to"]),
      ("tpl-promo",   "Product Promo",   "promo",    "{\"pace\":\"fast\",\"transitions\":\"zoom\"}",  ["promo",   "product"]),
      ("tpl-vlog",    "Daily Vlog",      "vlog",     "{\"style\":\"casual\",\"music\":\"upbeat\"}",  ["vlog",    "daily"]),
    ];
    for ((templateId, name, category, presetJson, tags) in seeds.values()) {
      if (templates.get(templateId) == null) {
        templates.add(templateId, {
          templateId; name; category; presetJson;
          thumbnailUrl = null; tags; createdAt = now;
        });
      };
    };
  };

  include ProfilesApi(accessControlState, profiles);
  include ProjectsApi(accessControlState, projects);
  include TemplatesApi(accessControlState, templates);
  include AiApi(accessControlState);
  include ExportsApi(accessControlState, exports);
};
