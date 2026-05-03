module {
  public type UserProfile = {
    userId : Text;
    displayName : Text;
    avatarUrl : ?Text;
    isPremium : Bool;
    projectCount : Nat;
    createdAt : Int;
  };
};
