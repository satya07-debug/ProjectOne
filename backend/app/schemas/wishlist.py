from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.schemas.product import ProductResponse


class WishlistItemCreate(BaseModel):
    product_id: str


class WishlistItemResponse(BaseModel):
    id: str
    product: ProductResponse
    added_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class WishlistResponse(BaseModel):
    id: str
    items: List[WishlistItemResponse]
    total_items: int

    class Config:
        from_attributes = True


class WishlistCheckResponse(BaseModel):
    in_wishlist: bool
    item_id: Optional[str] = None
