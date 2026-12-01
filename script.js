// Quantity buttons and prices for the 1 day checkout pages.
// This file is used by the date, checkout, payment, confirmed, and ticket pages.

var ticketPrice = 149;     // price of one Platinum 1 day pass

// The class on the <body> tells the script which pass this page is for.
// ga-flow = General Admission, vip-flow = VIP, no pass class = Platinum.
// two-day and three-day mean the page is for the 2 day or 3 day passes.
var isTwoDay = document.body.classList.contains("two-day");
var isThreeDay = document.body.classList.contains("three-day");

if (document.body.classList.contains("ga-flow")) {
  ticketPrice = 59;        // General Admission 1 day
  if (isTwoDay) {
    ticketPrice = 99;      // General Admission 2 days
  }
  if (isThreeDay) {
    ticketPrice = 129;     // General Admission 3 days
  }
} else if (document.body.classList.contains("vip-flow")) {
  ticketPrice = 119;       // VIP 1 day
  if (isTwoDay) {
    ticketPrice = 199;     // VIP 2 days
  }
  if (isThreeDay) {
    ticketPrice = 259;     // VIP 3 days
  }
} else if (isTwoDay) {
  ticketPrice = 249;       // Platinum 2 days
} else if (isThreeDay) {
  ticketPrice = 329;       // Platinum 3 days
}

var feePerTicket = 8;      // service fee for each ticket
var taxRate = 0.079;       // Milwaukee, Wisconsin sales tax: 5% state + 0.9% county + 2% city
var maxTickets = 10;       // the most tickets someone can buy

// Get the saved number of tickets (1 if nothing is saved yet)
function getQuantity() {
  var saved = 1;
  try {
    saved = Number(localStorage.getItem("tickets")) || 1;
  } catch (error) {
    saved = 1;
  }
  return saved;
}

// Put a dollar amount into every element with this class
function showMoney(className, amount) {
  var items = document.querySelectorAll("." + className);
  for (var i = 0; i < items.length; i++) {
    // Whole dollar amounts show as $71, amounts with cents show as $5.30
    if (amount === Math.round(amount)) {
      items[i].textContent = "$" + amount;
    } else {
      items[i].textContent = "$" + amount.toFixed(2);
    }
  }
}

// Update every number on the page for the current quantity
function updatePage(quantity) {
  var subtotal = ticketPrice * quantity;
  var fee = feePerTicket * quantity;
  var tax = Math.round(subtotal * taxRate * 100) / 100;   // tickets only, the service fee is not taxed
  var total = Math.round((subtotal + fee + tax) * 100) / 100;

  var count = document.querySelector(".stepper-count");
  if (count) {
    count.textContent = quantity;
  }

  showMoney("order-subtotal", subtotal);
  showMoney("order-fee", fee);
  showMoney("order-tax", tax);
  showMoney("order-grand-total", total);
  showMoney("pay-total", total);
  showMoney("confirm-total", total);
}

var quantity = getQuantity();

// The checkout page is where the quantity is picked. Every time someone
// comes to it (or back to it), the quantity starts over at 1.
function resetQuantity() {
  if (!document.querySelector(".stepper-count")) {
    return;
  }
  quantity = 1;
  try {
    localStorage.setItem("tickets", quantity);
  } catch (error) {
    // saving is not possible, the page still works
  }
  updatePage(quantity);
}

resetQuantity();
updatePage(quantity);
window.addEventListener("pageshow", resetQuantity);

// The minus and plus buttons only exist on the checkout page
var minusButton = document.querySelector(".stepper-minus");
var plusButton = document.querySelector(".stepper-plus");

function changeQuantity(change) {
  var newQuantity = quantity + change;
  if (newQuantity < 1 || newQuantity > maxTickets) {
    return;
  }
  quantity = newQuantity;
  try {
    localStorage.setItem("tickets", quantity);
  } catch (error) {
    // saving is not possible, the page still works
  }
  updatePage(quantity);
}

if (minusButton) {
  minusButton.addEventListener("click", function () {
    changeQuantity(-1);
  });
}

if (plusButton) {
  plusButton.addEventListener("click", function () {
    changeQuantity(1);
  });
}


// ---------- SELECT DATE PAGE ----------
// 1 day passes use round radio buttons: only one date can be picked.
// 2 day passes use checkboxes: two dates must be picked.
// This part highlights the picked dates and remembers them for the other pages.

var dateOptions = document.querySelectorAll(".date-option");
var dateInputs = document.querySelectorAll(".date-radio, .date-checkbox");
var daysNeeded = 1;
if (document.querySelector(".date-checkbox")) {
  daysNeeded = 2;
}

// Make a list of the dates that are picked right now
function getPickedDates() {
  var picked = [];
  for (var i = 0; i < dateInputs.length; i++) {
    if (dateInputs[i].checked) {
      picked.push(dateInputs[i].value);
    }
  }
  return picked;
}

// Add the highlight to picked dates. On 2 day pages, once two dates are
// picked the third one is turned off until one of the others is unpicked.
function updateDateOptions() {
  var pickedCount = getPickedDates().length;
  for (var i = 0; i < dateOptions.length; i++) {
    var input = dateOptions[i].querySelector(".date-radio, .date-checkbox");

    if (input.checked) {
      dateOptions[i].classList.add("date-option-selected");
    } else {
      dateOptions[i].classList.remove("date-option-selected");
    }

    // On 1 day pages, the dates that are not picked fade to 50%.
    // They can still be clicked to change the pick.
    if (daysNeeded === 1 && pickedCount >= 1 && !input.checked) {
      dateOptions[i].classList.add("date-option-dim");
    } else {
      dateOptions[i].classList.remove("date-option-dim");
    }

    if (daysNeeded === 2 && pickedCount >= 2 && !input.checked) {
      input.disabled = true;
      dateOptions[i].classList.add("date-option-off");
    } else {
      input.disabled = false;
      dateOptions[i].classList.remove("date-option-off");
    }
  }
}

for (var i = 0; i < dateInputs.length; i++) {
  dateInputs[i].addEventListener("change", function () {
    try {
      // Two dates are saved together, like "Fri, Aug 27 & Sat, Aug 28"
      localStorage.setItem("date", getPickedDates().join(" & "));
    } catch (error) {
      // saving is not possible, the page still works
    }
    updateDateOptions();
    document.querySelector(".date-message").classList.remove("date-message-show");
  });
}

// Start over every time the person comes to this page (or back to it):
// no dates are picked, and the old pick is forgotten.
function resetDates() {
  for (var j = 0; j < dateInputs.length; j++) {
    dateInputs[j].checked = false;
  }
  try {
    localStorage.removeItem("date");
  } catch (error) {
    // saving is not possible, the page still works
  }
  updateDateOptions();
}

if (dateInputs.length > 0) {
  resetDates();
  // Some browsers put the old picks back after the page loads,
  // so the reset runs again once the page is fully shown.
  window.addEventListener("pageshow", function (event) {
    resetDates();
    if (event.persisted) {
      setTimeout(resetDates, 100);
    }
  });
  window.addEventListener("load", resetDates);
}

// CONTINUE only works after the right number of dates are picked
var dateContinue = document.querySelector(".date-continue");
if (dateContinue) {
  dateContinue.addEventListener("click", function (event) {
    if (getPickedDates().length < daysNeeded) {
      event.preventDefault();
      document.querySelector(".date-message").classList.add("date-message-show");
    }
  });
}

// ---------- SHOW THE PICKED DATE ON THE LATER PAGES ----------
var pickedDate = "";
try {
  pickedDate = localStorage.getItem("date") || "";
} catch (error) {
  pickedDate = "";
}

// 3 day passes cover every day, so their pages keep the Aug 27–29 text
if (pickedDate !== "" && !isThreeDay) {
  var dateSpots = document.querySelectorAll(".order-date, .confirm-date");
  for (var k = 0; k < dateSpots.length; k++) {
    dateSpots[k].textContent = pickedDate;
  }

  var ticketDate = document.querySelector(".ticket-date");
  if (ticketDate) {
    ticketDate.textContent = pickedDate.toUpperCase();
  }
}


// Empty the contact and payment forms every time the page is shown,
// including when someone comes back with the browser's back button.
function clearForms() {
  var forms = document.querySelectorAll("form");
  for (var i = 0; i < forms.length; i++) {
    forms[i].reset();
  }
}

clearForms();
window.addEventListener("pageshow", clearForms);


// Contact page: show the "Message sent" pop up when the form is sent.
var contactForm = document.querySelector(".contact-form");
var messagePopup = document.querySelector(".message-popup");

if (contactForm && messagePopup) {
  contactForm.addEventListener("submit", function (event) {
    // Stop the browser from sending the form anywhere. The email is not real.
    event.preventDefault();
    messagePopup.classList.add("message-popup-open");
  });

  var closeButton = document.querySelector(".message-popup-button");
  closeButton.addEventListener("click", function () {
    messagePopup.classList.remove("message-popup-open");
    contactForm.reset();
  });

  // Coming back to the page with the back button should not show the pop up
  window.addEventListener("pageshow", function () {
    messagePopup.classList.remove("message-popup-open");
  });
}
