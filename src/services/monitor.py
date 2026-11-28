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

async def run_monitoring_cycle() -> None:

    #Ανοίγουμε σύνδεση με τη βάση δεδομένων για αυτόν τον κύκλο ελέγχων
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(MonitoredService).where(MonitoredService.is_active == True))

        #Βγάζουμε τις υπηρεσίες από το αποτέλεσμα της βάσης και τις βάζουμε σε μια λίστα
        services = result.scalars().all()

        if not services:
            return

        #Μεταμφιέζουμε τον worker σε κανονικό Chrome browser για να μην τον μπλοκάρουν τα sites ως bot
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }

        #Ανοίγουμε έναν κοινό HTTP client με όριο αναμονής 10 δευτερόλεπτα
        async with httpx.AsyncClient(timeout=10.0, headers=headers) as client:
            tasks = [check_single_service(service, client) for service in services]

            #Ξεκινάμε όλους τους ελέγχους ταυτόχρονα και περιμένουμε να τελειώσουν όλοι
            ping_logs = await asyncio.gather(*tasks)

        db.add_all(ping_logs)
        await db.commit()

        logger.info(f"Checked {len(ping_logs)} services.")

async def start_monitoring(interval_seconds: int = 15) -> None:
    while True:
        try:
            await run_monitoring_cycle()
        except Exception as exc:
            logger.error(f"Monitoring cycle failed: {exc}")

        await asyncio.sleep(interval_seconds)
