import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import ProfileTypes "../types/profiles";
import ProfileLib "../lib/profiles";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<Principal, ProfileTypes.UserProfile>,
) {
  public query ({ caller }) func getProfile(userId : Text) : async ?ProfileTypes.UserProfile {
    ProfileLib.getProfile(profiles, userId);
  };

  public shared ({ caller }) func createProfile(displayName : Text) : async ProfileTypes.UserProfile {
    ProfileLib.createProfile(profiles, caller, displayName);
  };

  public shared ({ caller }) func updateProfile(
    displayName : Text,
    avatarUrl : ?Text,
    isPremium : Bool,
  ) : async ProfileTypes.UserProfile {
    ProfileLib.updateProfile(profiles, caller, displayName, avatarUrl, isPremium);
  };
};
