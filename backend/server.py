from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import re
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class ParsedAddress(BaseModel):
    customer_name: Optional[str] = None
    address: str
    observations: Optional[str] = None
    phone: Optional[str] = None
    raw_text: str


class OrderCreate(BaseModel):
    customer_name: Optional[str] = None
    address: str
    observations: Optional[str] = None
    phone: Optional[str] = None
    raw_text: Optional[str] = None


class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: Optional[str] = None
    address: str
    observations: Optional[str] = None
    phone: Optional[str] = None
    raw_text: Optional[str] = None
    maps_url: str
    waze_url: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class DeliveryCreate(BaseModel):
    address: str
    customer_name: Optional[str] = None
    observations: Optional[str] = None
    maps_url: Optional[str] = None
    navigation_app: Optional[str] = None  # "maps" | "waze"


class Delivery(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    address: str
    customer_name: Optional[str] = None
    observations: Optional[str] = None
    maps_url: Optional[str] = None
    navigation_app: Optional[str] = None
    scanned_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ParseRequest(BaseModel):
    text: str


# ---------- Helpers ----------
def build_maps_url(address: str) -> str:
    from urllib.parse import quote
    return f"https://www.google.com/maps/dir/?api=1&destination={quote(address)}"


def build_waze_url(address: str) -> str:
    from urllib.parse import quote
    return f"https://waze.com/ul?q={quote(address)}&navigate=yes"


# Brazilian address detection heuristic
ADDRESS_KEYWORDS = r"(?:Rua|R\.|Avenida|Av\.|Travessa|Tv\.|Alameda|Al\.|Praça|Pç\.|Rodovia|Rod\.|Estrada|Est\.)"
CEP_RE = re.compile(r"\b\d{5}-?\d{3}\b")
PHONE_RE = re.compile(r"\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b")


def parse_address_from_text(text: str) -> ParsedAddress:
    raw = text.strip()
    lines = [ln.strip() for ln in re.split(r"[\r\n]+", raw) if ln.strip()]

    # Customer name extraction
    customer_name = None
    name_patterns = [
        r"(?:Cliente|Nome|Para)\s*[:\-]\s*(.+)",
    ]
    for ln in lines:
        for pat in name_patterns:
            m = re.search(pat, ln, re.IGNORECASE)
            if m:
                customer_name = m.group(1).strip().rstrip(",.;")
                break
        if customer_name:
            break

    # Phone
    phone = None
    pm = PHONE_RE.search(raw)
    if pm:
        phone = pm.group(0).strip()

    # Address: find a line with street keywords or CEP. Combine consecutive lines if needed.
    address = None
    addr_keyword_re = re.compile(ADDRESS_KEYWORDS, re.IGNORECASE)
    for i, ln in enumerate(lines):
        if addr_keyword_re.search(ln) or CEP_RE.search(ln):
            # Combine with next line if it looks like city/CEP continuation
            parts = [ln]
            if i + 1 < len(lines):
                nxt = lines[i + 1]
                if (CEP_RE.search(nxt) or
                        re.search(r"\b(?:bairro|cidade|cep)\b", nxt, re.IGNORECASE) or
                        re.search(r"[-/]", nxt)):
                    parts.append(nxt)
            address = ", ".join(parts)
            break

    # Fallback: if no clear address line, use the longest line that contains a number
    if not address:
        candidates = [ln for ln in lines if re.search(r"\d", ln)]
        if candidates:
            address = max(candidates, key=len)
        elif lines:
            address = max(lines, key=len)
        else:
            address = raw

    # Observations: lines containing "Obs", "Observ", "Complement"
    observations = None
    obs_patterns = [r"(?:Obs(?:erva[cç][aã]o)?|Complemento|Refer[eê]ncia)\s*[:\-]\s*(.+)"]
    for ln in lines:
        for pat in obs_patterns:
            m = re.search(pat, ln, re.IGNORECASE)
            if m:
                observations = m.group(1).strip()
                break
        if observations:
            break

    return ParsedAddress(
        customer_name=customer_name,
        address=address,
        observations=observations,
        phone=phone,
        raw_text=raw,
    )


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "RotaQR API", "version": "1.0"}


@api_router.post("/parse-address", response_model=ParsedAddress)
async def parse_address(req: ParseRequest):
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="Texto vazio")
    return parse_address_from_text(req.text)


@api_router.post("/orders", response_model=Order)
async def create_order(payload: OrderCreate):
    if not payload.address or not payload.address.strip():
        raise HTTPException(status_code=400, detail="Endereço obrigatório")
    order = Order(
        customer_name=payload.customer_name,
        address=payload.address.strip(),
        observations=payload.observations,
        phone=payload.phone,
        raw_text=payload.raw_text,
        maps_url=build_maps_url(payload.address.strip()),
        waze_url=build_waze_url(payload.address.strip()),
    )
    doc = order.model_dump()
    await db.orders.insert_one(doc)
    return order


@api_router.get("/orders", response_model=List[Order])
async def list_orders(limit: int = 100):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return [Order(**d) for d in docs]


@api_router.delete("/orders/{order_id}")
async def delete_order(order_id: str):
    res = await db.orders.delete_one({"id": order_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")
    return {"deleted": True}


@api_router.post("/deliveries", response_model=Delivery)
async def create_delivery(payload: DeliveryCreate):
    if not payload.address or not payload.address.strip():
        raise HTTPException(status_code=400, detail="Endereço obrigatório")
    delivery = Delivery(**payload.model_dump())
    await db.deliveries.insert_one(delivery.model_dump())
    return delivery


@api_router.get("/deliveries", response_model=List[Delivery])
async def list_deliveries(limit: int = 100):
    docs = await db.deliveries.find({}, {"_id": 0}).sort("scanned_at", -1).to_list(limit)
    return [Delivery(**d) for d in docs]


@api_router.delete("/deliveries/{delivery_id}")
async def delete_delivery(delivery_id: str):
    res = await db.deliveries.delete_one({"id": delivery_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entrega não encontrada")
    return {"deleted": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
