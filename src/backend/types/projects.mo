module {
  public type Project = {
    projectId : Text;
    userId : Text;
    title : Text;
    timelineJson : Text;
    thumbnailUrl : ?Text;
    duration : Float;
    createdAt : Int;
    updatedAt : Int;
  };
};
