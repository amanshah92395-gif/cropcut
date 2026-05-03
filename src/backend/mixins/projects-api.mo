import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import ProjectTypes "../types/projects";
import ProjectLib "../lib/projects";

mixin (
  accessControlState : AccessControl.AccessControlState,
  projects : Map.Map<Text, ProjectTypes.Project>,
) {
  public shared ({ caller }) func createProject(title : Text) : async ProjectTypes.Project {
    let userId = caller.toText();
    let projectId = userId # "-" # Time.now().toText();
    ProjectLib.createProject(projects, userId, projectId, title, Time.now());
  };

  public query ({ caller }) func getProjects() : async [ProjectTypes.Project] {
    ProjectLib.getProjects(projects, caller.toText());
  };

  public query ({ caller }) func getProject(projectId : Text) : async ?ProjectTypes.Project {
    ProjectLib.getProject(projects, projectId);
  };

  public shared ({ caller }) func updateProject(
    projectId : Text,
    title : Text,
    timelineJson : Text,
  ) : async ?ProjectTypes.Project {
    ProjectLib.updateProject(projects, caller.toText(), projectId, title, timelineJson, Time.now());
  };

  public shared ({ caller }) func deleteProject(projectId : Text) : async Bool {
    ProjectLib.deleteProject(projects, caller.toText(), projectId);
  };
};
