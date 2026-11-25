import asyncio
import logging
import time
import httpx

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.db.session import AsyncSessionLocal
from src.models.ping_log import PingLog
from src.models.service import MonitoredService

#logger για να καταγράφουμε μηνύματα και σφάλματα αυτού του αρχείου
logger = logging.getLogger(__name__)

async def check_single_service(service: MonitoredService, client: httpx.AsyncClient,) -> PingLog:
    #Ξεκινάμε το χρονόμετρο πριν το αίτημα
    start_time = time.perf_counter()

    try:
       #Στέλνουμε GET αίτημα στο URL (ακολουθώντας τυχόν redirects)
       response = await client.get(service.url, follow_redirects=True)

       #Υπολογίζουμε πόσα milliseconds έκανε να απαντήσει
       elapsed_ms = round((time.perf_counter() - start_time) * 1000, 2)

       #Ελέγχουμε αν ο κωδικός απάντησης ταιριάζει με αυτόν που περιμένουμε
       is_up = response.status_code == service.expected_status_code

       error_msg = None if is_up else f"Expected {service.expected_status_code}, got {response.status_code}"

       return PingLog (
           status_code = response.status_code,
           response_time_ms = elapsed_ms,
           is_up = is_up,
           error_message = error_msg,
           service_id = service.id
       )
    except httpx.RequestError as exc:
        return PingLog(
            status_code = None,
            response_time_ms = None,
            is_up = False,
            error_message = str(exc),
            service_id = service.id
        )
