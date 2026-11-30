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

var feePerTicket = 12;     // service fee for each ticket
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
    items[i].textContent = "$" + amount;
  }
}

// Update every number on the page for the current quantity
function updatePage(quantity) {
  var subtotal = ticketPrice * quantity;
  var fee = feePerTicket * quantity;
  var total = subtotal + fee;

  var count = document.querySelector(".stepper-count");
  if (count) {
    count.textContent = quantity;
  }

  showMoney("order-subtotal", subtotal);
  showMoney("order-fee", fee);
  showMoney("order-grand-total", total);
  showMoney("pay-total", total);
  showMoney("confirm-total", total);
}

var quantity = getQuantity();
updatePage(quantity);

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

// Bring back the dates if the person comes back to this page
if (dateInputs.length > 0) {
  var savedDate = "";
  try {
    savedDate = localStorage.getItem("date") || "";
  } catch (error) {
    savedDate = "";
  }
  var savedParts = savedDate.split(" & ");
  for (var j = 0; j < dateInputs.length; j++) {
    if (savedParts.indexOf(dateInputs[j].value) !== -1) {
      dateInputs[j].checked = true;
    }
  }
  updateDateOptions();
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
