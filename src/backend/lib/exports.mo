import Map "mo:core/Map";
import ExportTypes "../types/exports";

module {
  public type ExportRecord = ExportTypes.ExportRecord;

  public func saveExport(
    exports : Map.Map<Text, ExportRecord>,
    exportId : Text,
    projectId : Text,
    resolution : Text,
    fps : Nat,
    fileUrl : Text,
    now : Int,
  ) : ExportRecord {
    let record : ExportRecord = {
      exportId;
      projectId;
      resolution;
      fps;
      fileUrl;
      createdAt = now;
    };
    exports.add(exportId, record);
    record;
  };

  public func getExports(
    exports : Map.Map<Text, ExportRecord>,
    projectId : Text,
  ) : [ExportRecord] {
    let iter = exports.values().filter(func(e) { e.projectId == projectId });
    iter.toArray();
  };
};
