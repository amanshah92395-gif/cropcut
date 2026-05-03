import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import TemplateTypes "../types/templates";
import TemplateLib "../lib/templates";
import Time "mo:core/Time";

mixin (
  accessControlState : AccessControl.AccessControlState,
  templates : Map.Map<Text, TemplateTypes.Template>,
) {
  public query func getTemplates() : async [TemplateTypes.Template] {
    TemplateLib.getTemplates(templates);
  };

  public query func getTemplate(templateId : Text) : async ?TemplateTypes.Template {
    TemplateLib.getTemplate(templates, templateId);
  };

  public shared ({ caller }) func createTemplate(
    name : Text,
    category : Text,
    presetJson : Text,
    thumbnailUrl : ?Text,
  ) : async TemplateTypes.Template {
    let templateId = name # "-" # Time.now().toText();
    TemplateLib.createTemplate(templates, templateId, name, category, presetJson, thumbnailUrl, Time.now());
  };
};
