module {
  public type Template = {
    templateId : Text;
    name : Text;
    category : Text;
    presetJson : Text;
    thumbnailUrl : ?Text;
    tags : [Text];
    createdAt : Int;
  };
};
