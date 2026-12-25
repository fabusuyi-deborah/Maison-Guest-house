import { useGetBookingQuery, type Booking } from "../api/bookingApi";
import { BOOKING_CODE } from "../constants";
import Skeleton from "./Skeleton";

// "2026-04-25T15:00:00.000Z" -> "20260425T150000"
const toICSDate = (iso: string): string =>
  iso.slice(0, 19).replace(/[-:]/g, "");

// The API stores check-in/out as the guest house's local (Cassis) time,
// so we label them with the Paris time zone and let calendars convert.
const HOTEL_TIMEZONE = "Europe/Paris";

const generateICS = (booking: Booking): string => {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Maison Soleil//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.confirmationCode}@maison-soleil`,
    // When this file was created; must be in UTC, hence the trailing "Z"
    `DTSTAMP:${toICSDate(new Date().toISOString())}Z`,
    `DTSTART;TZID=${HOTEL_TIMEZONE}:${toICSDate(booking.checkIn)}`,
    `DTEND;TZID=${HOTEL_TIMEZONE}:${toICSDate(booking.checkOut)}`,
    "SUMMARY:Stay at Maison Soleil",
    // Commas must be escaped with a backslash in ICS text
    "LOCATION:12 Rue des Oliviers\\, Cassis",
    `DESCRIPTION:Booking confirmed — ${booking.roomName}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
};

const BookingHeader = () => {
  const { data: booking, isLoading } = useGetBookingQuery(BOOKING_CODE);

  const handleAddToCalendar = () => {
    if (!booking) return;

    const blob = new Blob([generateICS(booking)], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "maison-soleil-booking.ics";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="md:flex justify-between print:hidden">
      <div className="mb-2">
        <p className="font-dm-mono text-sm text-neutral-600">
          BOOKING · CONFIRMED
        </p>
        <h2 className="font-fraunces text-3xl md:text-4xl text-neutral-900">
          Bienvenue,
          {booking && (
            <span className="italic text-terracotta-600"> {booking.guestName}.</span>
          )}
          {isLoading && (
            <Skeleton className="ml-3 inline-block h-7 w-40 align-middle md:h-8" />
          )}
        </h2>
      </div>
      <div className="flex items-center gap-3  print:hidden">
        <button
          className=" text-xs md:text-sm text-neutral-900 border border-neutral-600 px-5 py-2 rounded-full"
          onClick={() => window.print()}
        >
          Print receipt
        </button>
        <button
          className="text-xs md:text-sm bg-neutral-900 text-neutral-50  px-5 py-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleAddToCalendar}
          disabled={!booking}
        >
          Add to calendar
        </button>
      </div>
    </div>
  );
};

export default BookingHeader;