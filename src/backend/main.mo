import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type MenuItem = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    available : Bool;
  };

  public type UserProfile = {
    name : Text;
  };

  var nextId = 1;
  let menuItems = Map.empty<Nat, MenuItem>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Menu Item CRUD Operations
  public shared ({ caller }) func addMenuItem(name : Text, description : Text, price : Nat, category : Text, available : Bool) : async MenuItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add menu items");
    };

    let item = {
      id = nextId;
      name;
      description;
      price;
      category;
      available;
    };
    menuItems.add(item.id, item);
    nextId += 1;
    item;
  };

  public shared ({ caller }) func updateMenuItem(id : Nat, name : Text, description : Text, price : Nat, category : Text, available : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update menu items");
    };

    let item : MenuItem = {
      id;
      name;
      description;
      price;
      category;
      available;
    };
    menuItems.add(id, item);
  };

  public shared ({ caller }) func deleteMenuItem(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete menu items");
    };

    if (not menuItems.containsKey(id)) {
      Runtime.trap("Menu item does not exist");
    };
    menuItems.remove(id);
  };

  public query ({ caller }) func getMenuItem(id : Nat) : async MenuItem {
    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Menu item not found") };
      case (?item) { item };
    };
  };

  public query ({ caller }) func getMenuItems() : async [MenuItem] {
    menuItems.values().toArray();
  };

  public query ({ caller }) func getMenuItemsByCategory(category : Text) : async [MenuItem] {
    menuItems.values().toArray().filter(func(item) { item.category == category });
  };

  public query ({ caller }) func getAvailableMenuItems() : async [MenuItem] {
    menuItems.values().toArray().filter(func(item) { item.available });
  };

  public query ({ caller }) func getMenuItemsByPriceRange(minPrice : Nat, maxPrice : Nat) : async [MenuItem] {
    menuItems.values().toArray().filter(
      func(item) {
        item.price >= minPrice and item.price <= maxPrice
      }
    );
  };

  // Seed data
  public shared ({ caller }) func seedData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can seed data");
    };

    if (menuItems.size() > 0) {
      Runtime.trap("Data has already been seeded");
    };

    let items : [MenuItem] = [
      // Burgers
      { id = 1; name = "Classic Burger"; description = "Juicy beef patty with lettuce, tomato, and onion"; price = 599; category = "burgers"; available = true },
      { id = 2; name = "Chicken Burger"; description = "Crispy chicken breast with mayo and pickles"; price = 649; category = "burgers"; available = true },
      { id = 3; name = "Veggie Burger"; description = "Grilled veggie patty with avocado and sprouts"; price = 579; category = "burgers"; available = true },
      // Sides
      { id = 4; name = "Fries"; description = "Golden, crispy french fries"; price = 299; category = "sides"; available = true },
      { id = 5; name = "Onion Rings"; description = "Breaded and fried onion rings"; price = 349; category = "sides"; available = true },
      { id = 6; name = "Salad"; description = "Mixed greens with tomatoes and cucumbers"; price = 399; category = "sides"; available = true },
      // Drinks
      { id = 7; name = "Soda"; description = "Choice of cola, lemon-lime, or root beer"; price = 199; category = "drinks"; available = true },
      { id = 8; name = "Milkshake"; description = "Vanilla, chocolate, or strawberry shake"; price = 349; category = "drinks"; available = true },
      { id = 9; name = "Iced Tea"; description = "Freshly brewed iced tea"; price = 249; category = "drinks"; available = true },
      // Desserts
      { id = 10; name = "Ice Cream Sundae"; description = "Vanilla ice cream with chocolate sauce and whipped cream"; price = 399; category = "desserts"; available = true },
      { id = 11; name = "Apple Pie"; description = "Warm apple pie with cinnamon"; price = 349; category = "desserts"; available = true },
      { id = 12; name = "Chocolate Brownie"; description = "Rich, fudgy chocolate brownie"; price = 299; category = "desserts"; available = true },
    ];

    var iter = items.values();
    var next_item : ?MenuItem = iter.next();
    while (next_item != null) {
      switch (next_item) {
        case (null) {};
        case (?item) {
          menuItems.add(item.id, item);
        };
      };
      next_item := iter.next();
    };

    nextId := 13;
  };
};
