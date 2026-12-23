from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.wishlist import (
    WishlistItemCreate,
    WishlistItemResponse,
    WishlistResponse,
    WishlistCheckResponse,
)
from app.services.wishlist_service import (
    get_or_create_wishlist,
    add_wishlist_item,
    remove_wishlist_item,
    remove_wishlist_product,
    get_wishlist_item_for_product,
)
from app.middleware.auth import get_current_user
from app.models.user import User
from app.models.wishlist import WishlistItem
from app.models.product import Product

router = APIRouter()


def build_product_payload(db: Session, product: Product) -> dict:
    seller = db.query(User).filter(User.id == product.seller_id).first()
    return {
        "id": product.id,
        "title": product.title,
        "description": product.description,
        "price": product.price,
        "category": product.category,
        "stock_quantity": product.stock_quantity,
        "status": product.status,
        "images": product.images or [],
        "views_count": product.views_count,
        "seller": {
            "id": seller.id,
            "business_name": seller.business_name or seller.full_name,
        },
        "average_rating": None,
        "total_reviews": 0,
        "created_at": product.created_at,
    }


def build_wishlist_item_response(db: Session, wishlist_item: WishlistItem) -> WishlistItemResponse | None:
    product = db.query(Product).filter(Product.id == wishlist_item.product_id).first()
    if not product:
        return None

    return WishlistItemResponse(
        id=wishlist_item.id,
        product=build_product_payload(db, product),
        added_at=wishlist_item.added_at,
    )


@router.get("", response_model=WishlistResponse)
async def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the current user's default wishlist."""
    wishlist = get_or_create_wishlist(db, current_user.id)
    wishlist_items = (
        db.query(WishlistItem)
        .filter(WishlistItem.wishlist_id == wishlist.id)
        .order_by(WishlistItem.added_at.desc())
        .all()
    )

    items_response = []
    for item in wishlist_items:
        item_response = build_wishlist_item_response(db, item)
        if item_response:
            items_response.append(item_response)

    return WishlistResponse(
        id=wishlist.id,
        items=items_response,
        total_items=len(items_response),
    )


@router.get("/products/{product_id}", response_model=WishlistCheckResponse)
async def check_wishlist_product(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Check whether a product is in the current user's wishlist."""
    wishlist_item = get_wishlist_item_for_product(db, current_user.id, product_id)
    return WishlistCheckResponse(
        in_wishlist=wishlist_item is not None,
        item_id=wishlist_item.id if wishlist_item else None,
    )


@router.post("/items", response_model=WishlistItemResponse, status_code=status.HTTP_201_CREATED)
async def add_item(
    item_data: WishlistItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a product to the current user's default wishlist."""
    wishlist_item = add_wishlist_item(db, current_user.id, item_data)
    item_response = build_wishlist_item_response(db, wishlist_item)
    return item_response


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_item(
    item_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove an item from the current user's default wishlist."""
    remove_wishlist_item(db, current_user.id, item_id)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_product(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove a product from the current user's default wishlist."""
    remove_wishlist_product(db, current_user.id, product_id)
