import Map "mo:core/Map";
import TemplateTypes "../types/templates";

module {
  public type Template = TemplateTypes.Template;

  public func getTemplates(
    templates : Map.Map<Text, Template>,
  ) : [Template] {
    templates.values().toArray();
  };

  public func getTemplate(
    templates : Map.Map<Text, Template>,
    templateId : Text,
  ) : ?Template {
    templates.get(templateId);
  };

  public func createTemplate(
    templates : Map.Map<Text, Template>,
    templateId : Text,
    name : Text,
    category : Text,
    presetJson : Text,
    thumbnailUrl : ?Text,
    now : Int,
  ) : Template {
    let template : Template = {
      templateId;
      name;
      category;
      presetJson;
      thumbnailUrl;
      tags = [];
      createdAt = now;
    };
    templates.add(templateId, template);
    template;
  };
};
