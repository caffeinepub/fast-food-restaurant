# Fast Food Restaurant Website

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Public-facing fast food restaurant website with the following pages/sections:
  - Hero section with restaurant name, tagline, and call-to-action (order now / view menu)
  - Menu section showing food categories (burgers, sides, drinks, desserts) with items, descriptions, and prices
  - About/Our Story section with brief description of the restaurant
  - Contact / Location section with address, hours, and phone number
  - Footer with social links and copyright

- Admin panel (login-protected) for managing menu items:
  - View all menu items
  - Add new menu item (name, description, price, category, available toggle)
  - Edit existing menu item
  - Delete menu item

- Backend data models:
  - MenuItem: id, name, description, price (Nat), category (text), available (Bool)
  - Backend CRUD operations for menu items
  - Seeded sample data for common fast food items

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan
1. Select authorization component for admin access
2. Generate Motoko backend with MenuItem data model and CRUD operations, seeded with sample data
3. Build React frontend:
   - Public landing page with Hero, Menu, About, Contact sections
   - Admin dashboard (behind auth) to manage menu items
   - Responsive layout for mobile and desktop
