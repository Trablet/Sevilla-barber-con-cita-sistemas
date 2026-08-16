/* =========================
   SEVILLA BARBER
   BOOKING SYSTEM
========================== */


/* =========================
   CONFIGURATION
========================== */

const OPEN_HOUR = 14;
const CLOSE_HOUR = 26; // 02:00 next day

const SLOT_DURATION = 13;

const BARBERS = [
    {
        id: "barber-1",
        name: "Barbero 1"
    },
    {
        id: "barber-2",
        name: "Barbero 2"
    }
];

const STORAGE_KEY = "sevilla-barber-bookings";


/* =========================
   DOM ELEMENTS
========================== */

const dateInput = document.getElementById("booking-date");

const bookingGrid = document.getElementById("booking-grid");

const selectedBooking = document.getElementById("selected-booking");

const selectedDateElement =
    document.getElementById("selected-date");

const selectedTimeElement =
    document.getElementById("selected-time");

const selectedBarberElement =
    document.getElementById("selected-barber");

const customerNameInput =
    document.getElementById("customer-name");

const customerPhoneInput =
    document.getElementById("customer-phone");

const confirmButton =
    document.getElementById("confirm-booking");

const bookingSuccess =
    document.getElementById("booking-success");

const successDetails =
    document.getElementById("success-details");

const newBookingButton =
    document.getElementById("new-booking");


/* =========================
   CURRENT SELECTION
========================== */

let selectedSlot = null;


/* =========================
   INITIALIZATION
========================== */

document.addEventListener("DOMContentLoaded", () => {

    setMinimumDate();

    dateInput.value = getTodayDate();

    generateBookingTable();

});


/* =========================
   DATE FUNCTIONS
========================== */

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function setMinimumDate() {

    dateInput.min = getTodayDate();

}


/* =========================
   TIME GENERATION
========================== */

function generateTimeSlots() {

    const slots = [];

    let minutesFromStart = 0;

    const totalMinutes =
        (CLOSE_HOUR - OPEN_HOUR) * 60;

    while (minutesFromStart < totalMinutes) {

        const totalMinutesToday =
            OPEN_HOUR * 60 + minutesFromStart;

        const hours =
            Math.floor(totalMinutesToday / 60);

        const minutes =
            totalMinutesToday % 60;

        const displayHour =
            hours >= 24
                ? hours - 24
                : hours;

        const time =
            `${String(displayHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

        slots.push(time);

        minutesFromStart += SLOT_DURATION;
    }

    return slots;
}


/* =========================
   BOOKING STORAGE
========================== */

function getBookings() {

    const saved =
        localStorage.getItem(STORAGE_KEY);

    if (!saved) {
        return [];
    }

    try {

        return JSON.parse(saved);

    } catch (error) {

        console.error(
            "Error loading bookings:",
            error
        );

        return [];
    }
}


function saveBookings(bookings) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
    );

}


/* =========================
   CHECK AVAILABILITY
========================== */

function isSlotOccupied(
    date,
    time,
    barberId
) {

    const bookings = getBookings();

    return bookings.some(
        booking =>
            booking.date === date &&
            booking.time === time &&
            booking.barberId === barberId
    );
}


/* =========================
   GENERATE BOOKING TABLE
========================== */

function generateBookingTable() {

    bookingGrid.innerHTML = "";

    selectedSlot = null;

    selectedBooking.classList.add("hidden");

    const selectedDate =
        dateInput.value;

    const times =
        generateTimeSlots();


    times.forEach(time => {

        const row =
            document.createElement("div");

        row.className = "booking-row";


        /* TIME */

        const timeElement =
            document.createElement("div");

        timeElement.className =
            "booking-time";

        timeElement.textContent =
            time;

        row.appendChild(timeElement);


        /* BARBERS */

        BARBERS.forEach(barber => {

            const slot =
                document.createElement("button");

            slot.type = "button";

            slot.className =
                "booking-slot";

            slot.dataset.time =
                time;

            slot.dataset.barber =
                barber.id;


            const occupied =
                isSlotOccupied(
                    selectedDate,
                    time,
                    barber.id
                );


            if (occupied) {

                slot.classList.add("occupied");

                slot.textContent =
                    "Ocupado";

                slot.disabled = true;

            } else {

                slot.classList.add("available");

                slot.textContent =
                    "Disponible";

                slot.addEventListener(
                    "click",
                    () => {

                        selectSlot(
                            selectedDate,
                            time,
                            barber
                        );

                    }
                );
            }


            row.appendChild(slot);

        });


        bookingGrid.appendChild(row);

    });

}


/* =========================
   SELECT SLOT
========================== */

function selectSlot(
    date,
    time,
    barber
) {

    /* Remove previous selection */

    document
        .querySelectorAll(".booking-slot.selected")
        .forEach(slot => {

            slot.classList.remove("selected");

        });


    /* Find clicked slot */

    const slot =
        document.querySelector(
            `.booking-slot[data-time="${time}"][data-barber="${barber.id}"]`
        );


    if (!slot) {
        return;
    }


    /* Select */

    slot.classList.add("selected");


    selectedSlot = {
        date: date,
        time: time,
        barberId: barber.id,
        barberName: barber.name
    };


    /* Show selected information */

    selectedDateElement.textContent =
        formatDate(date);

    selectedTimeElement.textContent =
        time;

    selectedBarberElement.textContent =
        barber.name;


    selectedBooking.classList.remove(
        "hidden"
    );


    /* Scroll to form */

    setTimeout(() => {

        selectedBooking.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }, 100);

}


/* =========================
   FORMAT DATE
========================== */

function formatDate(dateString) {

    const date =
        new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString(
        "es-ES",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}


/* =========================
   CONFIRM BOOKING
========================== */

confirmButton.addEventListener(
    "click",
    () => {

        if (!selectedSlot) {

            alert(
                "Selecciona primero un horario."
            );

            return;
        }


        const customerName =
            customerNameInput.value.trim();

        const customerPhone =
            customerPhoneInput.value.trim();


        /* Validate name */

        if (!customerName) {

            alert(
                "Introduce tu nombre."
            );

            customerNameInput.focus();

            return;
        }


        /* Validate phone */

        if (!customerPhone) {

            alert(
                "Introduce tu teléfono."
            );

            customerPhoneInput.focus();

            return;
        }


        /* Check again before saving */

        const alreadyBooked =
            isSlotOccupied(
                selectedSlot.date,
                selectedSlot.time,
                selectedSlot.barberId
            );


        if (alreadyBooked) {

            alert(
                "Este horario acaba de ser reservado. Por favor, selecciona otro."
            );

            generateBookingTable();

            return;
        }


        /* Create booking */

        const booking = {

            id:
                Date.now().toString(),

            date:
                selectedSlot.date,

            time:
                selectedSlot.time,

            barberId:
                selectedSlot.barberId,

            barberName:
                selectedSlot.barberName,

            customerName:
                customerName,

            customerPhone:
                customerPhone,

            createdAt:
                new Date().toISOString()

        };


        /* Save */

        const bookings =
            getBookings();

        bookings.push(booking);

        saveBookings(bookings);


        /* Show success */

        showSuccess(booking);

    }
);


/* =========================
   SUCCESS SCREEN
========================== */

function showSuccess(booking) {

    selectedBooking.classList.add(
        "hidden"
    );

    bookingSuccess.classList.remove(
        "hidden"
    );


    successDetails.innerHTML = `
        <strong>${escapeHTML(booking.customerName)}</strong><br>
        ${formatDate(booking.date)}<br>
        ${booking.time}<br>
        ${escapeHTML(booking.barberName)}
    `;


    /* Refresh table */

    generateBookingTable();

}


/* =========================
   NEW BOOKING
========================== */

newBookingButton.addEventListener(
    "click",
    () => {

        bookingSuccess.classList.add(
            "hidden"
        );

        customerNameInput.value = "";

        customerPhoneInput.value = "";

        selectedSlot = null;

        generateBookingTable();

        document
            .getElementById("reserva")
            .scrollIntoView({
                behavior: "smooth"
            });

    }
);


/* =========================
   DATE CHANGE
========================== */

dateInput.addEventListener(
    "change",
    () => {

        selectedSlot = null;

        selectedBooking.classList.add(
            "hidden"
        );

        bookingSuccess.classList.add(
            "hidden"
        );

        generateBookingTable();

    }
);


/* =========================
   HTML SAFETY
========================== */

function escapeHTML(value) {

    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}