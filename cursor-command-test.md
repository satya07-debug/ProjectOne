# Cursor Custom Command Test

This file is a small Markdown sample for testing a custom command in
Cursor.

## 1. Project overview

**Project:** Hive Marketplace\
**Purpose:** A sample marketplace application where buyers can browse
products and sellers can manage listings.

## 2. Example tasks

-   [ ] Review the project structure.
-   [ ] Check whether the backend starts successfully.
-   [ ] Check whether the frontend starts successfully.
-   [ ] Identify one improvement without changing existing behaviour.

## 3. Sample API notes

  ------------------------------------------------------------------------
  Method                  Endpoint                 Purpose
  ----------------------- ------------------------ -----------------------
  GET                     `/health`                Check backend health

  GET                     `/api/auth/me`           Get the current user's
                                                   profile

  GET                     `/api/seller/products`   List products for the
                                                   signed-in seller
  ------------------------------------------------------------------------

## 4. Example function

``` python
def get_seller_products(db, seller_id):
    """Return products belonging to a seller."""
    return db.query(Product).filter(
        Product.seller_id == seller_id
    ).all()
```

## 5. Instructions for a Cursor command

When testing your custom Cursor command, ask it to:

1.  Read this Markdown file.
2.  Summarize the project overview in two sentences.
3.  List the API endpoints in a table.
4.  Suggest two useful test cases.
5.  Do not modify any project files.

## 6. Expected output

A successful test should produce:

-   A short project summary.
-   A table containing the three sample endpoints.
-   Two concrete test cases.
-   No changes to files.
