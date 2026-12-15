# Coffee Hub – Software Requirements Specification (SRS)

Version 1.0 – Course Project (Section Task)

## 1. System Overview

Coffee Hub is a web-based specialty coffee store that goes beyond a regular online shop. It combines three ideas in one platform: an interactive coffee encyclopedia, a guided selection assistant, and a personal coffee profile. The goal is to help coffee lovers, and people who want to understand coffee, to find exactly the coffee they need and order it prepared the way they like.

The system connects **Customers** and **Administrators** to manage products, orders, and educational content efficiently, and to let customers make purchase decisions based on clear, accurate information.

### 1.1 Main Modules

- **Coffee Hub (Interactive Encyclopedia):** Instead of traditional articles, users explore coffee through interactive comparisons. For example, comparing Ethiopian beans (high acidity, floral and fruity notes), Brazilian beans (heavy body, nut and chocolate notes), and Yemeni beans (heritage, spice and berry notes). It also explains the difference between Arabica and Robusta visually, and includes a Flavor Wheel.
- **Coffee Wizard (Smart Selection Assistant):** The core engine of the store. It asks the user a short series of questions and recommends the suitable bean origin, roast level, and exact grind size.
- **Coffee Profile (Saved Preferences):** Saves the user's preferences so they can reorder their own blend or grind with one click, and shows brewing tips (extraction method, water temperature, coffee-to-water ratio).
- **Store:** Product browsing, search and filtering, cart, checkout with electronic payment, order tracking, and ratings and reviews.
- **Admin Panel:** Management of products, educational content, orders, users, and reports.

### 1.2 Scope of Version 1.0

This version covers the essential features only. Future versions may extend the system (for example AI-based recommendations, mobile application, additional languages, subscriptions, and loyalty programs).

### 1.3 Assumptions and Constraints

- The system is a web application, first released in **English**.
- The Coffee Wizard uses fixed rule-based logic (question answers mapped to a recommendation), not machine learning.
- Payments are processed through an external payment gateway; the system does not store card details.
- Users must have an internet connection and a modern web browser.

## 2. Functional Requirements

### 2.1 User Management

- **FR-01:** The system shall allow a new user to register an account as a Customer (name, email, password, phone).
- **FR-02:** The system shall allow registered users and administrators to log in and shall verify their identity (Authentication and Authorization).
- **FR-03:** The system shall allow users to reset a forgotten password through their registered email.
- **FR-04:** The system shall allow users to view and edit their profile (name, phone, delivery address).

### 2.2 Coffee Hub (Interactive Encyclopedia)

- **FR-05:** The system shall allow any visitor to browse coffee origins (e.g., Ethiopia, Brazil, Yemen) with their key characteristics: acidity, body, and flavor notes.
- **FR-06:** The system shall allow users to select two or more origins and view a side-by-side comparison.
- **FR-07:** The system shall present a simple visual comparison between Arabica and Robusta.
- **FR-08:** The system shall display an interactive Flavor Wheel that lets users explore flavor categories and see which coffees match them.
- **FR-09:** The system shall provide a short explanation of roast levels (Light, Medium, Dark) and brewing methods.

### 2.3 Coffee Wizard (Smart Selection Assistant)

- **FR-10:** The system shall ask the user which brewing tool they have (Espresso, V60 / Pour-over, Moka Pot, Turkish Cezve, French Press, or Cold Brew).
- **FR-11:** The system shall ask how the user prefers to drink coffee (black, or with milk and additions).
- **FR-12:** The system shall ask for the user's preferred flavor direction (fruity and acidic, or classic such as chocolate, nuts, and caramel).
- **FR-13:** Based on the answers, the system shall automatically recommend: the suitable bean origin, the roast level (Light / Medium / Dark), and the exact grind size matched to the chosen brewing tool.
- **FR-14:** The system shall allow the user to add the recommended coffee directly to the cart with the recommended settings pre-selected.
- **FR-15:** The system shall allow the user to retake the Wizard or adjust any answer at any time.

### 2.4 Store and Product Customization

- **FR-16:** The system shall display the list of available coffee products with price, origin, roast level, and availability.
- **FR-17:** The system shall allow users to search products by name and filter them by origin, roast level, flavor notes, and price.
- **FR-18:** The system shall allow the user to customize a product before purchase: grind size, package weight, and roast level (where available).
- **FR-19:** The system shall allow the user to add products to the cart, change quantities, and remove items.
- **FR-20:** The system shall calculate the order total and display a summary before checkout.

### 2.5 Orders and Payment

- **FR-21:** The system shall allow a logged-in customer to place an order from the cart.
- **FR-22:** The system shall allow the customer to pay electronically through the payment gateway.
- **FR-23:** The system shall create the order with status "Pending" after payment is verified, and shall change it to "Payment Failed" if payment fails.
- **FR-24:** The system shall allow the customer to track order status (Pending, Confirmed, Preparing, Shipped, Delivered, Cancelled).
- **FR-25:** The system shall allow the customer to cancel an order before it enters the Preparing status.
- **FR-26:** The system shall send the customer a notification with the order number and each status update.

### 2.6 Coffee Profile

- **FR-27:** The system shall allow a customer to save a custom coffee profile (origin, roast level, grind size, brewing tool, and weight).
- **FR-28:** The system shall allow the customer to reorder any saved profile with a single click.
- **FR-29:** The system shall display brewing tips for each saved profile: extraction method, water temperature, and coffee-to-water ratio.
- **FR-30:** The system shall allow the customer to edit or delete saved profiles.

### 2.7 Ratings and Reviews

- **FR-31:** The system shall allow a customer to rate and review a product they have purchased.
- **FR-32:** The system shall display the average rating and reviews on the product page.

### 2.8 Admin Panel

- **FR-33:** The system shall provide an Admin dashboard to view users, orders, and key statistics.
- **FR-34:** The system shall allow the Admin to add, edit, delete, and mark products as available or unavailable.
- **FR-35:** The system shall allow the Admin to manage encyclopedia content (origins, comparisons, Flavor Wheel data, roast and brewing information).
- **FR-36:** The system shall allow the Admin to manage Wizard rules (the mapping from answers to recommended origin, roast, and grind).
- **FR-37:** The system shall allow the Admin to view and update the status of incoming orders.
- **FR-38:** The system shall allow the Admin to manage user accounts (view, suspend, activate).
- **FR-39:** The system shall allow the Admin to generate sales and order reports and export them as PDF.

## 3. Non-Functional Requirements

### 3.1 Performance and Availability

- **NFR-01:** Page loads and search queries shall respond in no more than 2 seconds under normal load.
- **NFR-02:** The Coffee Wizard shall return its recommendation within 1 second after the last answer is submitted.
- **NFR-03:** The system shall be available at least 99.5% of the time.

### 3.2 Security and Data Protection

- **NFR-04:** Passwords shall be stored hashed (e.g., bcrypt or SHA-256 with salt), never as plain text.
- **NFR-05:** All communication shall use HTTPS/TLS.
- **NFR-06:** The system shall apply Role-Based Access Control (RBAC) so that Guests, Customers, and Admins only access what their role allows.
- **NFR-07:** Card data shall be handled only by the payment gateway and never stored in the system database.

### 3.3 Usability

- **NFR-08:** The user interface shall be simple, responsive, and usable on desktop, tablet, and mobile screens.
- **NFR-09:** A first-time user shall be able to complete the Coffee Wizard without any instructions.
- **NFR-10:** Comparisons and the Flavor Wheel shall be understandable to non-experts, using visuals and short plain-language text.

### 3.4 Maintainability and Extensibility

- **NFR-11:** The system shall be built in a modular way so that new origins, brewing tools, and Wizard rules can be added without changing the code structure.
- **NFR-12:** The system shall support adding more languages in future versions.

### 3.5 Reliability

- **NFR-13:** The system shall keep orders consistent: no order shall be confirmed without a verified payment.
- **NFR-14:** The database shall be backed up daily.
