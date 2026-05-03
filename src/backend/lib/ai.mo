
module {
  public func requestAICaption(videoUrl : Text) : Text {
    "1\n00:00:00,000 --> 00:00:03,000\n[Auto-caption stub] " # videoUrl;
  };

  public func requestAIBackgroundRemove(imageUrl : Text) : Text {
    imageUrl # "?bg_removed=1";
  };

  public func requestAIBeautify(imageUrl : Text) : Text {
    imageUrl # "?beautify=1";
  };

  public func requestAIVoiceChange(audioUrl : Text, effect : Text) : Text {
    audioUrl # "?effect=" # effect;
  };

  public func requestAIThumbnail(projectId : Text) : [Text] {
    [
      "https://cdn.cropcut.app/thumb/" # projectId # "_1.jpg",
      "https://cdn.cropcut.app/thumb/" # projectId # "_2.jpg",
      "https://cdn.cropcut.app/thumb/" # projectId # "_3.jpg",
    ];
  };
};
