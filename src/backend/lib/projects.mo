import Map "mo:core/Map";
import ProjectTypes "../types/projects";

module {
  public type Project = ProjectTypes.Project;

  public func createProject(
    projects : Map.Map<Text, Project>,
    caller : Text,
    projectId : Text,
    title : Text,
    now : Int,
  ) : Project {
    let project : Project = {
      projectId;
      userId = caller;
      title;
      timelineJson = "{}";
      thumbnailUrl = null;
      duration = 0.0;
      createdAt = now;
      updatedAt = now;
    };
    projects.add(projectId, project);
    project;
  };

  public func getProjects(
    projects : Map.Map<Text, Project>,
    userId : Text,
  ) : [Project] {
    let iter = projects.values().filter(func(p) { p.userId == userId });
    iter.toArray();
  };

  public func getProject(
    projects : Map.Map<Text, Project>,
    projectId : Text,
  ) : ?Project {
    projects.get(projectId);
  };

  public func updateProject(
    projects : Map.Map<Text, Project>,
    caller : Text,
    projectId : Text,
    title : Text,
    timelineJson : Text,
    now : Int,
  ) : ?Project {
    switch (projects.get(projectId)) {
      case null { null };
      case (?p) {
        if (p.userId != caller) { null } else {
          let updated : Project = { p with title; timelineJson; updatedAt = now };
          projects.add(projectId, updated);
          ?updated;
        };
      };
    };
  };

  public func deleteProject(
    projects : Map.Map<Text, Project>,
    caller : Text,
    projectId : Text,
  ) : Bool {
    switch (projects.get(projectId)) {
      case null { false };
      case (?p) {
        if (p.userId != caller) { false } else {
          projects.remove(projectId);
          true;
        };
      };
    };
  };
};
