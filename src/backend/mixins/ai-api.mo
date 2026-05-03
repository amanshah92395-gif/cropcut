import AccessControl "mo:caffeineai-authorization/access-control";
import AiLib "../lib/ai";

mixin (
  accessControlState : AccessControl.AccessControlState,
) {
  public shared ({ caller }) func requestAICaption(videoUrl : Text) : async Text {
    AiLib.requestAICaption(videoUrl);
  };

  public shared ({ caller }) func requestAIBackgroundRemove(imageUrl : Text) : async Text {
    AiLib.requestAIBackgroundRemove(imageUrl);
  };

  public shared ({ caller }) func requestAIBeautify(imageUrl : Text) : async Text {
    AiLib.requestAIBeautify(imageUrl);
  };

  public shared ({ caller }) func requestAIVoiceChange(audioUrl : Text, effect : Text) : async Text {
    AiLib.requestAIVoiceChange(audioUrl, effect);
  };

  public shared ({ caller }) func requestAIThumbnail(projectId : Text) : async [Text] {
    AiLib.requestAIThumbnail(projectId);
  };
};
