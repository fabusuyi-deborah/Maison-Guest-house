import barcodeImage from "../assets/images/icon-barcode.svg"
import { useGetBookingQuery } from "../api/bookingApi"
import {
  formatMoney,
  formatShortDate,
  formatTime,
  formatWeekday,
} from "../utils/format"

// Temporary: later this will come from the URL or the logged-in guest
const BOOKING_CODE = "MS-2026-0421-AH"

const ReceiptCard = () => {
  const { data: booking, isLoading, isError } = useGetBookingQuery(BOOKING_CODE)

  const codeParts = booking?.confirmationCode.split("-") ?? []
  const codeLine1 = codeParts.slice(0, 2).join("-")
  const codeLine2 = codeParts.slice(2).join("-")

  return (
    <div className="overflow-hidden rounded-3xl bg-neutral-50 p-6 shadow-xl md:h-108 md:p-8">
      {isLoading && (
        <p className="font-dm-mono text-sm text-neutral-500">
          Loading your booking…
        </p>
      )}

      {isError && (
        <p className="font-dm-sans text-sm text-neutral-700">
          We couldn't load your booking. Please try again.
        </p>
      )}

      {booking && (
        <>
          <div className="flex items-start justify-between">
            <p className="font-dm-mono text-xs uppercase tracking-widest text-neutral-500">
              Receipt
            </p>

            <div className="text-right">
              <p className="font-dm-mono text-xs text-neutral-500">
                № {codeLine1}
              </p>

              <p className="font-dm-mono text-xs text-neutral-500">
                {codeLine2}
              </p>
            </div>
          </div>

          <h3 className="font-fraunces text-2xl text-neutral-900">
            Your stay
          </h3>

          <div className="mt-6 flex justify-between">
            <div>
              <p className="font-dm-mono text-xs uppercase tracking-widest text-neutral-500">
                Check in
              </p>

              <p className="mt-1 font-fraunces text-3xl text-neutral-900">
                {formatShortDate(booking.checkIn)}
              </p>

              <p className="mt-1 font-dm-sans text-sm text-neutral-500">
                {formatWeekday(booking.checkIn)} · {formatTime(booking.checkIn)}
              </p>
            </div>

            <div className="text-right">
              <p className="font-dm-mono text-xs uppercase tracking-widest text-neutral-500">
                Check out
              </p>

              <p className="mt-1 font-fraunces text-3xl text-neutral-900">
                {formatShortDate(booking.checkOut)}
              </p>

              <p className="mt-1 font-dm-sans text-sm text-neutral-500">
                {formatWeekday(booking.checkOut)} · {formatTime(booking.checkOut)}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {booking.lineItems.map((item) => (
              <div key={item.id} className="flex justify-between">
                <p className="font-dm-sans text-sm text-neutral-700">
                  {item.label}
                </p>

                <p className="font-dm-mono text-sm text-neutral-700">
                  {formatMoney(item.priceCents, booking.currency)}
                </p>
              </div>
            ))}
          </div>

          <hr className="mt-4 border-t border-dashed border-neutral-300" />

          <div className="mt-4 flex items-center justify-between">
            <p className="font-dm-mono text-xs uppercase tracking-widest text-neutral-900">
              Total paid
            </p>

            <p className="font-fraunces text-2xl text-neutral-900">
              {formatMoney(booking.totalCents, booking.currency)}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <p className="font-dm-mono text-xs uppercase tracking-widest text-neutral-500">
              Paid · {booking.paymentMethod} · {booking.currency}
            </p>

            <img src={barcodeImage} alt="Barcode" className="h-8" />
          </div>
        </>
      )}
    </div>
  )
}

export default ReceiptCard