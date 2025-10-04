// appUber.js (ES module)
// OOP-based UberApp with mid-range vehicles, OTP modal, cancellation, support/complaints
// Save this file as appUber.js and ensure it's loaded from UberApp.html

class Driver {
  constructor(id, name, rating = 4.7) {
    this.id = id;
    this.name = name;
    this.rating = rating;
    this.available = true;
  }
}

class Vehicle {
  constructor(
    id,
    name,
    category,
    baseFare,
    perKm,
    perMin,
    seats = 4,
    img = ""
  ) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.baseFare = baseFare;
    this.perKm = perKm;
    this.perMin = perMin;
    this.seats = seats;
    this.img = img;
  }
  estimate(distanceKm) {
    const duration = Math.max(8, Math.round(distanceKm * 2));
    const fare =
      this.baseFare + this.perKm * distanceKm + this.perMin * duration;
    // mild random surge simulation
    const surge = Math.random() > 0.9 ? 1.12 : 1;
    return Math.max(35, Math.round(fare * surge));
  }
}

class Ride {
  constructor(id, vehicle, driver, pickup, drop, distanceKm, phone) {
    this.id = id;
    this.vehicle = vehicle;
    this.driver = driver;
    this.pickup = pickup;
    this.drop = drop;
    this.distanceKm = distanceKm;
    this.phone = phone;
    this.status = "pending";
    this.createdAt = new Date();
    this.otp = null;
    this.fare = vehicle.estimate(distanceKm);
  }
  sendOtp() {
    this.otp = String(Math.floor(100000 + Math.random() * 900000));
    return this.otp;
  }
  verifyOtp(code) {
    if (this.otp && String(code) === String(this.otp)) {
      this.status = "confirmed";
      return true;
    }
    return false;
  }
  cancel(reason) {
    this.status = "cancelled";
    this.cancelReason = reason;
    this.cancelledAt = new Date();
  }
}

class SupportCenter {
  constructor() {
    this.tickets = [];
  }
  create(type, message) {
    const ticket = {
      id: "T" + Date.now(),
      type,
      message,
      status: "open",
      createdAt: new Date(),
    };
    this.tickets.unshift(ticket);
    return ticket;
  }
}

class UberApp {
  constructor() {
    // DOM
    this.vehiclesEl = document.getElementById("vehicles");
    this.activityEl = document.getElementById("activityList");
    this.currentBookingEl = document.getElementById("currentBooking");
    this.modalRoot = document.getElementById("modalRoot");
    this.toastEl = document.getElementById("toast");

    this.pickupInput = document.getElementById("pickup");
    this.dropInput = document.getElementById("drop");
    this.distanceInput = document.getElementById("distance");

    // Data stores
    this.drivers = [];
    this.vehicles = [];
    this.rides = [];
    this.currentRide = null;
    this.support = new SupportCenter();

    // Init
    this.seedDrivers();
    this.seedVehicles();
    this.attachUI();
    this.renderVehicles();
  }

  seedDrivers() {
    const names = [
      "Amit Kumar",
      "Priya Sharma",
      "Rajesh Singh",
      "Neha Jain",
      "Vikram Gupta",
      "Anjali Verma",
      "Manish Yadav",
      "Kavita Nair",
      "Suresh Patel",
      "Deepak Reddy",
    ];
    this.drivers = names.map(
      (n, i) =>
        new Driver("DRV" + (500 + i), n, (4.2 + Math.random() * 0.8).toFixed(1))
    );
  }

  seedVehicles() {
    // Mid-range / 16-18 models (approx 15-25L segment)
    const vlist = [
      [
        "V01",
        "Maruti Baleno",
        "Hatchback",
        35,
        8,
        1.5,
        5,
        "https://img.icons8.com/fluency/48/car--v1.png",
      ],
      [
        "V02",
        "Hyundai i20",
        "Hatchback",
        38,
        8.5,
        1.6,
        5,
        "https://img.icons8.com/fluency/48/car--v1.png",
      ],
      [
        "V03",
        "Tata Tiago",
        "Hatchback",
        32,
        7.5,
        1.4,
        5,
        "https://img.icons8.com/fluency/48/car--v1.png",
      ],
      [
        "V04",
        "Maruti Swift",
        "Hatchback",
        34,
        8,
        1.5,
        5,
        "https://img.icons8.com/fluency/48/car--v1.png",
      ],
      [
        "V05",
        "Honda City",
        "Sedan",
        50,
        10,
        1.8,
        5,
        "https://img.icons8.com/fluency/48/sedan.png",
      ],
      [
        "V06",
        "Hyundai Verna",
        "Sedan",
        48,
        9.5,
        1.7,
        5,
        "https://img.icons8.com/fluency/48/sedan.png",
      ],
      [
        "V07",
        "Toyota Yaris",
        "Sedan",
        45,
        9,
        1.6,
        5,
        "https://img.icons8.com/fluency/48/sedan.png",
      ],
      [
        "V08",
        "Tata Tigor",
        "Sedan",
        36,
        8.2,
        1.5,
        5,
        "https://img.icons8.com/fluency/48/sedan.png",
      ],
      [
        "V09",
        "Hyundai Creta",
        "SUV",
        70,
        12,
        2.2,
        5,
        "https://img.icons8.com/fluency/48/suv.png",
      ],
      [
        "V10",
        "Kia Seltos",
        "SUV",
        72,
        12.5,
        2.3,
        5,
        "https://img.icons8.com/fluency/48/suv.png",
      ],
      [
        "V11",
        "Tata Harrier",
        "SUV",
        75,
        13,
        2.4,
        5,
        "https://img.icons8.com/fluency/48/suv.png",
      ],
      [
        "V12",
        "MG Hector",
        "SUV",
        68,
        11.5,
        2.1,
        5,
        "https://img.icons8.com/fluency/48/suv.png",
      ],
      [
        "V13",
        "Mahindra XUV300",
        "SUV",
        60,
        11,
        2.0,
        5,
        "https://img.icons8.com/fluency/48/suv.png",
      ],
      [
        "V14",
        "Maruti Brezza",
        "SUV",
        58,
        10.5,
        1.9,
        5,
        "https://img.icons8.com/fluency/48/suv.png",
      ],
      [
        "V15",
        "Toyota Innova Crysta",
        "MUV",
        95,
        14,
        2.6,
        7,
        "https://img.icons8.com/fluency/48/van.png",
      ],
      [
        "V16",
        "Marazzo",
        "MUV",
        65,
        11.8,
        2.1,
        7,
        "https://img.icons8.com/fluency/48/van.png",
      ],
      [
        "V17",
        "Ertiga",
        "MUV",
        55,
        10.2,
        1.9,
        7,
        "https://img.icons8.com/fluency/48/van.png",
      ],
      [
        "V18",
        "Honda Amaze",
        "Sedan",
        40,
        8.8,
        1.6,
        5,
        "https://img.icons8.com/fluency/48/sedan.png",
      ],
    ];

    this.vehicles = vlist.map((v) => new Vehicle(...v));
  }

  attachUI() {
    document
      .getElementById("refreshBtn")
      .addEventListener("click", () => this.refreshDrivers());
    document
      .getElementById("openSupport")
      .addEventListener("click", () => this.openSupportModal());
    document
      .getElementById("openComplaints")
      .addEventListener("click", () => this.openComplaintsModal());
    this.distanceInput.addEventListener("input", () => this.renderVehicles());
  }

  renderVehicles() {
    this.vehiclesEl.innerHTML = "";
    const distance = parseFloat(this.distanceInput.value) || 5;

    this.vehicles.forEach((v) => {
      const fare = v.estimate(distance);
      const card = document.createElement("div");
      card.className = "card p-4 flex gap-3 items-center justify-between";
      card.innerHTML = `
        <div class="flex gap-3 items-center">
          <img src="${v.img}" alt="car" class="w-12 h-12"/>
          <div>
            <div class="font-semibold">${v.name}</div>
            <div class="text-xs text-gray-500">${v.category} • Seats: ${v.seats}</div>
          </div>
        </div>
        <div class="text-right">
          <div class="font-bold text-lg">₹${fare}</div>
          <div class="text-xs text-gray-500">est.</div>
          <div class="mt-2 flex gap-2 justify-end">
            <button data-id="${v.id}" class="btn-book px-3 py-1 bg-indigo-600 text-white rounded">Book</button>
            <button data-id="${v.id}" class="btn-info px-3 py-1 border rounded">Info</button>
          </div>
        </div>
      `;
      this.vehiclesEl.appendChild(card);
    });

    // attach events
    this.vehiclesEl
      .querySelectorAll(".btn-book")
      .forEach((b) => b.addEventListener("click", (e) => this.handleBook(e)));
    this.vehiclesEl
      .querySelectorAll(".btn-info")
      .forEach((b) =>
        b.addEventListener("click", (e) => this.showVehicleInfo(e))
      );
  }

  refreshDrivers() {
    this.drivers.forEach((d) => (d.available = Math.random() > 0.25));
    this.log("[System] Drivers refreshed");
    this.showToast("Drivers updated");
  }

  pickDriver() {
    const avail = this.drivers.filter((d) => d.available);
    if (avail.length === 0) return null;
    avail.sort((a, b) => b.rating - a.rating);
    const driver = avail[0];
    driver.available = false;
    return driver;
  }

  handleBook(e) {
    const vid = e.currentTarget.dataset.id;
    const vehicle = this.vehicles.find((v) => v.id === vid);
    const pickup = this.pickupInput.value.trim() || "Unknown";
    const drop = this.dropInput.value.trim() || "Unknown";
    const distance = parseFloat(this.distanceInput.value) || 5;

    // Phone / OTP modal (built-in)
    const modal = this._createModal(`
      <h3 class="text-lg font-semibold mb-2">Confirm Booking — ${
        vehicle.name
      }</h3>
      <p class="text-sm text-gray-600 mb-3">${vehicle.category} • Seats: ${
      vehicle.seats
    } • Est Fare: ₹${vehicle.estimate(distance)}</p>
      <p class="text-sm text-gray-600 mb-2">Enter passenger mobile number (10 digits):</p>
      <div class="flex gap-2 mb-3">
        <input id="modalPhone" class="border px-3 py-2 rounded flex-1" placeholder="9876543210" />
        <button id="modalSend" class="bg-indigo-600 text-white px-4 py-2 rounded">Send OTP</button>
      </div>
      <div class="mt-4 flex justify-end"><button id="modalClose" class="px-3 py-1 border rounded">Close</button></div>
    `);

    modal
      .querySelector("#modalClose")
      .addEventListener("click", () => modal.remove());
    modal.querySelector("#modalSend").addEventListener("click", () => {
      const phone = modal.querySelector("#modalPhone").value.trim();
      if (!/^\d{10}$/.test(phone)) {
        alert("Enter valid 10-digit phone");
        return;
      }

      const driver = this.pickDriver();
      if (!driver) {
        alert("No drivers available. Try refresh.");
        modal.remove();
        return;
      }

      const ride = new Ride(
        "R" + Date.now(),
        vehicle,
        driver,
        pickup,
        drop,
        distance,
        phone
      );
      this.rides.push(ride);
      this.currentRide = ride;
      const otp = ride.sendOtp(); // simulated: OTP generated client-side
      this.log(
        `OTP ${otp} sent to +91-${phone.slice(0, 3)}-XXXX-${phone.slice(
          7
        )} (simulated)`
      );
      modal.remove();

      // OTP verification modal
      this._showOtpModal(ride);
      this.updateCurrentBookingUI();
    });
  }

  showVehicleInfo(e) {
    const vid = e.currentTarget.dataset.id;
    const v = this.vehicles.find((x) => x.id === vid);
    const infoModal = this._createModal(`
      <h3 class="text-lg font-semibold mb-2">${v.name}</h3>
      <div class="text-sm text-gray-600 mb-2">${v.category} • Seats: ${v.seats}</div>
      <div class="text-sm mb-3">Base: ₹${v.baseFare} • ₹${v.perKm}/km • ₹${v.perMin}/min</div>
      <div class="text-right"><button id="closeInfo" class="px-3 py-1 border rounded">Close</button></div>
    `);
    infoModal
      .querySelector("#closeInfo")
      .addEventListener("click", () => infoModal.remove());
  }

  _showOtpModal(ride) {
    const modal = this._createModal(`
      <h3 class="text-lg font-semibold mb-2">Verify OTP for ${
        ride.vehicle.name
      }</h3>
      <p class="text-sm text-gray-600 mb-3">OTP sent to +91-${ride.phone.slice(
        0,
        3
      )}-XXXX-${ride.phone.slice(7)}</p>
      <div class="flex gap-2 mb-3 items-center">
        <input id="otpField" class="otp-input border px-3 py-2 rounded" maxlength="6" placeholder="6-digit OTP" />
        <button id="verifyBtn" class="bg-emerald-600 text-white px-4 py-2 rounded">Verify</button>
        <button id="resendBtn" class="px-4 py-2 border rounded">Resend</button>
      </div>
      <div class="text-sm text-gray-500">Driver: ${ride.driver.name} (${
      ride.driver.id
    }) • Est Fare: ₹${ride.fare}</div>
      <div class="mt-4 flex justify-between">
        <button id="cancelRideBtn" class="text-red-600 underline">Cancel Ride</button>
        <button id="closeModal" class="px-3 py-1 border rounded">Close</button>
      </div>
    `);

    modal
      .querySelector("#closeModal")
      .addEventListener("click", () => modal.remove());
    modal.querySelector("#resendBtn").addEventListener("click", () => {
      const newOtp = ride.sendOtp();
      this.log(`OTP re-sent: ${newOtp} (simulated)`);
      this.showToast("OTP re-sent (simulated)");
    });

    modal.querySelector("#verifyBtn").addEventListener("click", () => {
      const code = modal.querySelector("#otpField").value.trim();
      if (ride.verifyOtp(code)) {
        this.log(
          `Ride Confirmed — ${ride.vehicle.name} • Driver: ${ride.driver.name} (${ride.driver.id}) • Fare: ₹${ride.fare}`
        );
        this.currentRide = ride;
        this.updateCurrentBookingUI();
        modal.remove();
        alert("OTP verified — ride confirmed");
      } else {
        alert("Incorrect OTP — try again or resend.");
      }
    });

    modal.querySelector("#cancelRideBtn").addEventListener("click", () => {
      const reason = prompt("Enter cancellation reason:");
      if (reason) {
        ride.cancel(reason);
        this.log(`Ride Cancelled — ${ride.vehicle.name} • Reason: ${reason}`);
        modal.remove();
        this.updateCurrentBookingUI();
      }
    });
  }

  _createModal(innerHtml) {
    // Create modal wrapper and append to modalRoot
    const root = document.createElement("div");
    root.className = "modal-root";
    root.innerHTML = `<div class="bg-white rounded-xl p-6 w-full max-w-md">${innerHtml}</div>`;
    // remove existing modals optionally (keeps single modal)
    this.modalRoot.innerHTML = "";
    this.modalRoot.appendChild(root);
    return root;
  }

  updateCurrentBookingUI() {
    if (!this.currentRide || this.currentRide.status === "cancelled") {
      this.currentBookingEl.textContent = "No active booking";
      return;
    }
    const r = this.currentRide;
    this.currentBookingEl.innerHTML = `
      <div class="text-sm">
        <div><strong>${r.vehicle.name}</strong></div>
        <div>Driver: ${r.driver.name} (${r.driver.id}) • Status: ${r.status}</div>
        <div>Fare: ₹${r.fare} • Distance: ${r.distanceKm} km</div>
        <div class="mt-2 flex gap-2">
          <button id="cancelActive" class="px-3 py-1 border rounded">Cancel</button>
          <button id="contactSupport" class="px-3 py-1 bg-indigo-600 text-white rounded">Support</button>
        </div>
      </div>
    `;
    document.getElementById("cancelActive").addEventListener("click", () => {
      const reason = prompt("Enter reason to cancel active ride:");
      if (reason) {
        r.cancel(reason);
        this.log(`Active ride cancelled — Reason: ${reason}`);
        this.updateCurrentBookingUI();
      }
    });
    document
      .getElementById("contactSupport")
      .addEventListener("click", () => this.openSupportModal());
  }

  openSupportModal() {
    const msg = prompt("Describe your issue for support (short):");
    if (msg) {
      const ticket = this.support.create("support", msg);
      this.log(`Support ticket opened: ${ticket.id} — "${msg}"`);
      alert(`Support ticket ${ticket.id} opened. Our team will contact you.`);
    }
  }

  openComplaintsModal() {
    const msg = prompt("File a complaint (provide details):");
    if (msg) {
      const ticket = this.support.create("complaint", msg);
      this.log(`Complaint filed: ${ticket.id} — "${msg}"`);
      alert(`Complaint ${ticket.id} registered. We will review and respond.`);
    }
  }

  log(message) {
    const li = document.createElement("li");
    li.className = "py-2 border-b last:border-b-0";
    li.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    this.activityEl.prepend(li);
  }

  showToast(msg, time = 3000) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove("hidden");
    setTimeout(() => this.toastEl.classList.add("hidden"), time);
  }
}

// Initialize app
window.addEventListener("DOMContentLoaded", () => {
  window.app = new UberApp();
});
