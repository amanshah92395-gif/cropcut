import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import ExportTypes "../types/exports";
import ExportLib "../lib/exports";

mixin (
  accessControlState : AccessControl.AccessControlState,
  exports : Map.Map<Text, ExportTypes.ExportRecord>,
) {
  public shared ({ caller }) func saveExport(
    projectId : Text,
    resolution : Text,
    fps : Nat,
    fileUrl : Text,
  ) : async ExportTypes.ExportRecord {
    let exportId = projectId # "-" # Time.now().toText();
    ExportLib.saveExport(exports, exportId, projectId, resolution, fps, fileUrl, Time.now());
  };

  public query ({ caller }) func getExports(projectId : Text) : async [ExportTypes.ExportRecord] {
    ExportLib.getExports(exports, projectId);
  };
};
