import Map "mo:core/Map";
import Principal "mo:core/Principal";
import ProfileTypes "../types/profiles";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

module {
  public type UserProfile = ProfileTypes.UserProfile;

  public func getProfile(
    profiles : Map.Map<Principal, UserProfile>,
    userId : Text,
  ) : ?UserProfile {
    let target = Principal.fromText(userId);
    profiles.get(target);
  };

  public func createProfile(
    profiles : Map.Map<Principal, UserProfile>,
    caller : Principal,
    displayName : Text,
  ) : UserProfile {
    let existing = profiles.get(caller);
    switch (existing) {
      case (?p) { p };
      case null {
        let profile : UserProfile = {
          userId = caller.toText();
          displayName;
          avatarUrl = null;
          isPremium = false;
          projectCount = 0;
          createdAt = Time.now();
        };
        profiles.add(caller, profile);
        profile;
      };
    };
  };

  public func updateProfile(
    profiles : Map.Map<Principal, UserProfile>,
    caller : Principal,
    displayName : Text,
    avatarUrl : ?Text,
    isPremium : Bool,
  ) : UserProfile {
    let existing = switch (profiles.get(caller)) {
      case (?p) { p };
      case null { Runtime.trap("Profile not found") };
    };
    let updated : UserProfile = { existing with displayName; avatarUrl; isPremium };
    profiles.add(caller, updated);
    updated;
  };
};
