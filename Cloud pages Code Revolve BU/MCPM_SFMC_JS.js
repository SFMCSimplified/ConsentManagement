    function showLoader() {
      const loader = document.getElementById("global-loader");
      if (loader) loader.style.display = "flex";
    }

    function hideLoader() {
      const loader = document.getElementById("global-loader");
      if (loader) loader.style.display = "none";
    }

  function showModalLoader() {
  const spinners = document.querySelectorAll(".modalspinnercontainer");
    spinners.forEach(spinner => spinner.style.display = "flex");
  }

  function hideModalLoader() {
      const spinners = document.querySelectorAll(".modalspinnercontainer");
    spinners.forEach(spinner => spinner.style.display = "none");
  }

  document.addEventListener("DOMContentLoaded", function () {
    // ===== Advanced Options Modal =====
    const advancedOptionsModal = document.getElementById("advanced-options-modal");
    const openAdvancedBtn = document.getElementById("advanced-options-btn");
    const closeAdvancedBtn = document.getElementById("advanced-options-close");
    const cancelAdvancedBtn = document.getElementById("advanced-options-cancel");
    const saveAdvancedBtn = document.getElementById("advanced-options-save");
    const checkboxes = document.querySelectorAll('#advanced-options-form input[type="checkbox"]');

    // Prevent toggling checkbox when clicking on <p> inside .subscription-description
    document.querySelectorAll('.subscription-description p').forEach(p => {
      p.addEventListener('click', function(e) {
        e.stopPropagation();
      });
    });

    console.log("Don't Market Key:", key);
    console.log("Don't Market Email:", email);

    let savedCheckboxes = new Set();
    checkboxes.forEach(cb => {
      if (cb.checked) savedCheckboxes.add(cb.id);
    });

    let tempCheckboxes = new Set(savedCheckboxes);

    function closeAdvancedOptionsModal() {
      if (advancedOptionsModal.open) {
        advancedOptionsModal.close();
      }
    }

    openAdvancedBtn.addEventListener("click", () => {
      checkboxes.forEach(cb => {
        cb.checked = savedCheckboxes.has(cb.id);
      });

      tempCheckboxes = new Set(savedCheckboxes);

      advancedOptionsModal.showModal();

      checkboxes.forEach(cb => {
        cb.addEventListener("change", function () {
          if (this.checked) tempCheckboxes.add(this.id);
          else tempCheckboxes.delete(this.id);
        });
      });
    });

    saveAdvancedBtn.addEventListener("click", () => {
      showModalLoader();
      const deleteEl = document.getElementById("delete");
      const profileEl = document.getElementById("profile");
      const marketEl = document.getElementById("market");
      const trackEl = document.getElementById("track");
      const processEl = document.getElementById("process");

      const wasDoNotMarketCheckedBefore = savedCheckboxes.has("market");
      const isDoNotMarketNowChecked = marketEl.checked;

      const data = {
        SubscriberKey: key,
        DeleteMyData: deleteEl.checked,
        DoNotProfile: profileEl.checked,
        DoNotMarket: marketEl.checked,
        DoNotTrack: trackEl.checked,
        DoNotProcess: processEl.checked
      };

      fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/cuecm0i25wd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })
        .then(res => {
          if (!res.ok) throw new Error("Error saving preferences: " + res.status);
          return res.text();
        })
        .then(() => {
              // Step 2: Handle DoNotMarket follow-ups
      let followupPromise = Promise.resolve();

      // Scenario 1: Newly checked Do Not Market (unsubscribe)
      if (!wasDoNotMarketCheckedBefore && isDoNotMarketNowChecked) {
        followupPromise = fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/z51wcdxkafb", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subkey: key })
        }).then(res => {
          if (!res.ok) throw new Error("Unsubscribe failed: " + res.status);
          return res.text();
        });
      }

      // Scenario 2: Unchecked Do Not Market (resubscribe)
      if (wasDoNotMarketCheckedBefore && !isDoNotMarketNowChecked) {
        followupPromise = fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/cnbw03mkw5y", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subkey: key, email: email })
        }).then(res => {
          if (!res.ok) throw new Error("Resubscribe failed: " + res.status);
          return res.text();
        });
      }

      return followupPromise;
    })
    .then(() => {
      // All backend actions succeeded
      savedCheckboxes = new Set();
      checkboxes.forEach(cb => {
        if (cb.checked) savedCheckboxes.add(cb.id);
      });

       // Update all UI buttons after success
    document.querySelectorAll(".button-pair").forEach(pair => {
      const unsubscribe = pair.querySelector(".unsubscribe");
      const subscribe = pair.querySelector(".subscribe");

      if (unsubscribe) {
        unsubscribe.setAttribute("aria-pressed", "true");
        unsubscribe.textContent = "Unsubscribed";
        unsubscribe.classList.add("active");
      }

      if (subscribe) {
        subscribe.setAttribute("aria-pressed", "false");
        subscribe.textContent = "Subscribe";
        subscribe.classList.remove("active");
      }
    });

      hideModalLoader();
      closeAdvancedOptionsModal();
      setTimeout(() => {
        showToast("Preferences saved successfully.");
      }, 300);
    })
    .catch(err => {
      console.error("Advanced preferences save error:", err);
      hideModalLoader();// Hide loader on error
      showToast("Failed to save preferences. Please try again.");
    });

  });

  cancelAdvancedBtn.addEventListener("click", closeAdvancedOptionsModal);
  closeAdvancedBtn.addEventListener("click", closeAdvancedOptionsModal);

    // ===== Subscriptions Modal =====
    const subscriptionsModal = document.getElementById("subscriptions-modal");
    const openSubscriptionsBtn = document.getElementById("show-all-button");
    const subscriptionsCloseBtn = document.getElementById("subscriptions-close");

    function closeSubscriptionsModal() {
      if (subscriptionsModal.open) {
        subscriptionsModal.close();
      }
    }

    openSubscriptionsBtn.addEventListener("click", () => {
      subscriptionsModal.showModal();
    });

    subscriptionsCloseBtn.addEventListener("click", closeSubscriptionsModal);

    // ===== Unsubscribe All Modal =====
    const unsubscribeModal = document.getElementById("modal");
    const openUnsubscribeBtn = document.getElementById("unsubscribe-all-btn");
    const closeBtn = unsubscribeModal.querySelector(".dialog-close");
    const cancelBtn = unsubscribeModal.querySelector(".dialog-cancel");
    const confirmBtn = document.getElementById("confirm-unsubscribe");

    function closeModal() {
      if (unsubscribeModal.open) {
        unsubscribeModal.close();
      }
    }

    openUnsubscribeBtn.addEventListener("click", () => {
      if (!unsubscribeModal.open) {
        unsubscribeModal.showModal();
      }
    });

    closeBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    unsubscribeModal.addEventListener("click", (e) => {
      if (e.target === unsubscribeModal) {
        closeModal();
      }
    });

    confirmBtn.addEventListener("click", () => {
    const subscriberkey = key; // assumes 'key' is globally available
    const pay = { subkey: subscriberkey };
    showModalLoader();

    fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/z51wcdxkafb", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(pay)
    })
      .then(response => {
        if (!response.ok) throw new Error("Server returned status " + response.status);
        return response.text();
      })
      .then(() => {
        // Update all UI buttons
        document.querySelectorAll(".button-pair").forEach(pair => {
          const unsubscribe = pair.querySelector(".unsubscribe");
          const subscribe = pair.querySelector(".subscribe");

          if (unsubscribe) {
            unsubscribe.setAttribute("aria-pressed", "true");
            unsubscribe.textContent = "Unsubscribed";
            unsubscribe.classList.add("active");
          }

          if (subscribe) {
            subscribe.setAttribute("aria-pressed", "false");
            subscribe.textContent = "Subscribe";
            subscribe.classList.remove("active");
          }
        });
          })
          .catch(error => {
            console.error("Error unsubscribing:", error);
            showToast("Error unsubscribing. Please try again.", true);
          })
          .finally(() => {
            // Hide loader and close modal in both success & error
            hideModalLoader();
            closeModal();
            showToast("You have been unsubscribed from all communications.");
          });
      });

    // ===== Unsubscribe from BU Modal =====
    const buModal = document.getElementById("modal-bu");
    const openBUButton = document.getElementById("unsubscribe-bu-btn");
    const closeBttn = buModal.querySelector(".dialog-close");
    const cancelBttn = buModal.querySelector(".dialog-cancel");
    const confirmBttn = document.getElementById("confirm-bu-unsubscribe");
  console.log("BU button clicked", buModal);

    function closeBUModal() {
      if (buModal.open) {
        buModal.close();
      }
    }

    openBUButton.addEventListener("click", () => {
      if (!buModal.open) {
        buModal.showModal();
      }
    });

    closeBttn.addEventListener("click", closeBUModal);
    cancelBttn.addEventListener("click", closeBUModal);
    buModal.addEventListener("click", (e) => {
      if (e.target === buModal) closeBUModal();
    });

    confirmBttn.addEventListener("click", () => {
    showModalLoader();
    const ymid = mid; // This MID must be globally accessible
    const hiddenDiv = document.getElementById('hidden-pref-array');
    const rawData = hiddenDiv.getAttribute('data-pl').replace(/&quot;/g, '"');
    const emailElement = document.querySelector('td.editable[data-field="email"]');
    const email = emailElement ? emailElement.textContent.trim() : '';

    let preferences = [];
    const preftopublication = [];

    try {
      preferences = JSON.parse(rawData);
    } catch (e) {
      hideModalLoader();
      console.error("JSON parse error:", e);
      showToast("Error reading subscription data.");
      return;
    }

    const buPreferences = preferences.filter(pref => pref.Mid === ymid);

    if (buPreferences.length === 0) {
      hideModalLoader();
      showToast("No preferences found for this BU.");
      return;
    }

    buPreferences.forEach(pref => {
      preftopublication.push({
        pbname: pref.Name,
        BUID: ymid,
        ListId: pref.prefid,
        status: 'false',
        EmailAddress: email,
        Key: key // This must be globally declared or injected from AMPscript
      });
    });

    const trackingPayload = [{
      Key: key,
      EmailAddress: email,
      pbname: buPreferences.map(p => p.Name)
    }];

    // Optional tracking request
    fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/wub4412oawz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trackingPayload)
    }).catch(err => {
      console.error("Tracking call failed:", err);
    });

    // Main update request
    fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/jwq1tb0yydg", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(preftopublication)
    })
      .then(res => {
        if (!res.ok) throw new Error("Response not OK: " + res.status);
        return res.text();
      })
      .then(() => {
        // UI updated only after success
        buPreferences.forEach(pref => {
          const listId = pref.prefid;
          document.querySelectorAll(`[data-listid="${listId}"]`).forEach(btn => {
            if (btn.classList.contains('subscribe')) {
              btn.setAttribute('aria-pressed', 'false');
              btn.textContent = 'Subscribe';
            }
            if (btn.classList.contains('unsubscribe')) {
              btn.setAttribute('aria-pressed', 'true');
              btn.textContent = 'Unsubscribed';
            }
          });
        });

        hideModalLoader();
        closeBUModal();
        showToast("You have been unsubscribed from all communications of this Business Unit.");
      })
      .catch(error => {
        console.error("Unsubscribe BU error:", error);
        hideModalLoader();
        closeBUModal();
        showToast("Failed to unsubscribe from BU. Please try again.");
      });
  });

  const buttonPairs = document.querySelectorAll(".button-pair");

  buttonPairs.forEach(pair => {
    const unsubscribeBtn = pair.querySelector(".unsubscribe");
    const subscribeBtn = pair.querySelector(".subscribe");

    [unsubscribeBtn, subscribeBtn].forEach(button => {
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-pressed") === "false") {
          const allButtons = document.querySelectorAll(".subscribe");
          let flag = false;
          const pressedTrueCount = Array.from(allButtons).filter(button =>
          button.getAttribute("aria-pressed") === "true"
        ).length;

        if(pressedTrueCount ==0){
          flag = true;
        }

          const isSubscribing = button.classList.contains("subscribe");
          const listId = button.dataset.listid;

          const hiddenDiv = document.getElementById("hidden-pref-array");
          const rawData = hiddenDiv.getAttribute("data-pl").replace(/&quot;/g, '"');

          let preferences;
          try {
            preferences = JSON.parse(rawData);
          } catch (e) {
            console.error("JSON parse error:", e);
            return;
          }

          const matchedPref = preferences.find(item => item.prefid === listId);
          if (!matchedPref) {
            console.warn("No preference matched for listId:", listId);
            return;
          }

          const { Name: pbname, Mid: mid } = matchedPref;
          const preferenceName = pair.closest("li").querySelector("h4").textContent.trim();
          const email = document.querySelector('td.editable[data-field="email"]')?.textContent.trim() || '';

          const prevStates = {
            unsubscribe: {
              text: unsubscribeBtn.textContent,
              pressed: unsubscribeBtn.getAttribute("aria-pressed")
            },
            subscribe: {
              text: subscribeBtn.textContent,
              pressed: subscribeBtn.getAttribute("aria-pressed")
            }
          };

          const requestData = [{
            Key: key,
            pbname,
            status: isSubscribing.toString(),
            EmailAddress: email,
            BUID: mid,
            ListId: listId,
            flag : flag
          }];

          showLoader();
          showModalLoader();

          // First request: main preference update
          fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/i5bzejzecr1", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
          })
          .then(response => {

            if (!response.ok) throw new Error("Primary request failed");
            return response.text();
          })
          .then((data) => {
          if(JSON.parse(data).status!='200'){

      return ;
  }




            // Second request: backup API call
            return fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/jwq1tb0yydg", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(requestData)
            });
      }).then(res => {
            if (!res.ok) throw new Error("Backup request failed");
            return res.text();
        }).then((data) => {
            // Update UI after successful requests
            const parsedData = JSON.parse(data);
            if (parsedData.status !== '200') {
              throw new Error("Backup request returned non-200 status");
            }
          }
          ).then(() => {
            // Third request: privacy settings (conditional)
            updateUIButtonStates(listId, isSubscribing);
              hideLoader();
              hideModalLoader();

              showToast("Your preferences have been updated successfully.");
            const marketEl = document.getElementById("market");

            if (!marketEl || !marketEl.checked) return;

            const profileEl = document.getElementById("profile");
            const deleteEl = document.getElementById("delete");
            const trackEl = document.getElementById("track");
            const processEl = document.getElementById("process");

            marketEl.checked = false;

            const privacyData = {
              SubscriberKey: key,
              DeleteMyData: deleteEl.checked,
              DoNotProfile: profileEl.checked,
              DoNotMarket: false,
              DoNotTrack: trackEl.checked,
              DoNotProcess: processEl.checked
            };

            return fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/cuecm0i25wd", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(privacyData)
            }).then(res => {
              if (res.ok) {
                document.getElementById('market').checked = true;

              }
            });
          })
          .catch(error => {
            console.error("Error in one of the chained requests:", error);
            rollbackUIButtonStates(unsubscribeBtn, subscribeBtn, prevStates);
            showToast(`Error updating preference for <strong>${preferenceName}</strong>. Please try again.`);
          })
          .finally(() => {
            hideLoader();
            hideModalLoader();
          });
        }
      });
    });
  });

  // 🔧 Helper: update UI states
  function updateUIButtonStates(listId, isSubscribing) {
    const allButtonPairs = document.querySelectorAll(".button-pair");
    allButtonPairs.forEach(pair => {
      const subBtn = pair.querySelector(".subscribe");
      const unsubBtn = pair.querySelector(".unsubscribe");

      if (subBtn?.dataset.listid === listId && unsubBtn?.dataset.listid === listId) {
        subBtn.setAttribute("aria-pressed", isSubscribing ? "true" : "false");
        subBtn.textContent = isSubscribing ? "Subscribed" : "Subscribe";

        unsubBtn.setAttribute("aria-pressed", isSubscribing ? "false" : "true");
        unsubBtn.textContent = isSubscribing ? "Unsubscribe" : "Unsubscribed";
      }
    });
  }

  // 🔧 Helper: rollback UI if fetch fails
  function rollbackUIButtonStates(unsubBtn, subBtn, prev) {
    unsubBtn.setAttribute("aria-pressed", prev.unsubscribe.pressed);
    unsubBtn.textContent = prev.unsubscribe.text;

    subBtn.setAttribute("aria-pressed", prev.subscribe.pressed);
    subBtn.textContent = prev.subscribe.text;
  }


  // ===== Toast Handling =====
  let timeoutFadeReset, timeoutDismiss;
  const toast = document.getElementById("messages");
  const defaultMessage = toast.querySelector(".dialog-content").innerHTML;

  toast.querySelector(".dialog-close").addEventListener("click", () => {
    toast.classList.remove("updated", "show", "dismiss", "show-toast");
    toast.querySelector(".dialog-content").innerHTML = defaultMessage;
    if (!toast.classList.contains("ui-toast")) toast.focus();
  });

  function showToast(message) {
    const containerId = "toast-container";
    let container = document.getElementById(containerId);

    // Find open <dialog> if any
    const openDialog = document.querySelector("dialog[open]");

    // Create container if it doesn't exist
    if (!container) {
      container = document.createElement("div");
      container.id = containerId;
      container.style.position = "fixed";
      container.style.bottom = "20px";
      container.style.right = "20px";
      container.style.zIndex = "2147483647";
      container.style.display = "flex";
      container.style.flexDirection = "column";
      container.style.alignItems = "flex-end";
      container.style.gap = "10px";

      // Inject inside open dialog to ensure top layer
      if (openDialog) {
        openDialog.appendChild(container);
      } else {
        document.body.appendChild(container);
      }
    } else {
      // If dialog is now open and container is not inside it, move it
      if (openDialog && container.parentNode !== openDialog) {
        openDialog.appendChild(container);
      } else if (!openDialog && container.parentNode !== document.body) {
        document.body.appendChild(container);
      }
    }

    // Create toast box
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <button class="toast-close" aria-label="Close">×</button>
      <div class="toast-content"><p>${message}</p></div>
    `;

    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
      toast.classList.add("show-toast");
    });
  });
    // Close button logic
    toast.querySelector(".toast-close").addEventListener("click", () => {
      toast.classList.remove("show-toast");
      toast.classList.add("dismiss");
      setTimeout(() => toast.remove(), 600);
    });

    // Auto-dismiss
    setTimeout(() => {
      toast.classList.remove("show-toast");
      toast.classList.add("dismiss");
      setTimeout(() => toast.remove(), 600);
    }, 4000);
  }
  });
  // Table data Edit icon
  document.addEventListener("DOMContentLoaded", function () {
    function validateInput(value, field) {
    if (!value.trim()) {
      return "This field is required.";
    }

    if (field === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return "Please enter a valid email.";
      }
    }

    if (field === "phone") {
      const phoneRegex = /^[0-9]{10}$/; // Only 10-digit numbers
      if (!phoneRegex.test(value)) {
        return "Phone number must be exactly 10 digits.";
      }
    }

    if (field === "first-name" || field === "last-name") {
      const nameRegex = /^[a-zA-Z\s]+$/;
      if (!nameRegex.test(value)) {
        return "Name must contain only letters and spaces.";
      }
    }

    return ""; // valid
  }

    function handleEditClick(event) {
      const td = event.currentTarget.parentElement;
      const field = td.getAttribute("data-field");
      const span = td.querySelector("span");
      const currentValue = span ? span.textContent.trim() : "";

      // Create input
      const input = document.createElement("input");
      input.type = "text";
      input.value = currentValue;
      input.style.marginBottom = "5px";

      // Create error message container
      const errorMsg = document.createElement("div");
      errorMsg.className = "error-msg";
      errorMsg.style.color = "red";
      errorMsg.style.fontSize = "12px";
      errorMsg.style.marginTop = "3px";

      td.innerHTML = "";
      td.appendChild(input);
      td.appendChild(errorMsg);
      input.focus();

      function saveInput() {
    const newValue = input.value.trim();
    const error = validateInput(newValue, field);

    if (error) {
      errorMsg.textContent = error;
      input.focus();
      return;
    }

    input.disabled = true;
    errorMsg.textContent = "Saving...";
    errorMsg.style.color = "blue";

    // Prepare backend payload
    const data = {
      SubscriberKey: key,
      FirstName: document.querySelector('[data-field="first-name"] span')?.textContent.trim() || "",
      LastName: document.querySelector('[data-field="last-name"] span')?.textContent.trim() || "",
      Email: document.querySelector('td.editable[data-field="email"]')?.textContent.trim() || "",
      Phone: document.querySelector('[data-field="phone"] span')?.textContent.trim() || ""
    };

    // Update the field that was edited
    if (field === "first-name") data.FirstName = newValue;
    if (field === "last-name") data.LastName = newValue;
    if (field === "email") data.Email = newValue;
    if (field === "phone") data.Phone = newValue;

    // Call backend to save data
    fetch("https://mc-zbtgvdlwk4v8ynz-yh08qzczy.pub.sfmc-content.com/gili3ddex1i", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
      if (result.success) {
        // Update UI on success
        td.innerHTML = `
          <span class="td-color">${newValue}</span>
          <i class="fa fa-pencil edit-icon" style="cursor:pointer; margin-left: 5px;"></i>
        `;
        td.querySelector(".edit-icon").addEventListener("click", handleEditClick);
  // Update Welcome Name if First Name is changed
    if (field === "first-name") {
      const welcomeEl = document.getElementById("welcome-name");
      if (welcomeEl) {
        welcomeEl.textContent = `Welcome, ${newValue}`;
      }
    }
      } else {
        input.disabled = false;
        errorMsg.textContent = result.message || "Save failed";
        errorMsg.style.color = "red";
        input.focus();
      }
    })
    .catch(err => {
      input.disabled = false;
      console.error("Save error:", err);
      errorMsg.textContent = "Save failed — try again.";
      errorMsg.style.color = "red";
      input.focus();
    });
  }


      input.addEventListener("blur", saveInput);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          saveInput();
        }
      });
    }

    // Initial bind
    document.querySelectorAll(".editable .edit-icon").forEach(icon => {
      icon.addEventListener("click", handleEditClick);
    });
  });

  //show more button
  function applyShowMore() {
    document.querySelectorAll('.description-text').forEach(descPara => {
      const fullText = descPara.getAttribute('data-fulltext') || descPara.textContent.trim();
      const words = fullText.split(/\s+/);
      const isMobile = window.innerWidth <= 768;
      const wordLimit = isMobile ? 15 : 20;

      if (!descPara.getAttribute('data-fulltext')) {
        descPara.setAttribute('data-fulltext', fullText);
      }

      if (words.length > wordLimit) {
        const shortText = words.slice(0, wordLimit).join(' ') + '...';
        descPara.textContent = shortText;

        let toggle = document.createElement('span');
        toggle.className = 'toggle-link';
        toggle.style.marginLeft = '8px';
        toggle.textContent = 'Show more';

        let expanded = false;

        toggle.onclick = function () {
          expanded = !expanded;
          descPara.textContent = expanded ? fullText : shortText;
          toggle.textContent = expanded ? 'Show less' : 'Show more';
          descPara.appendChild(document.createTextNode(' '));
          descPara.appendChild(toggle);

          // adjust margin if inside button-pair
          const parent = descPara.closest('li') || descPara.closest('.subscription-item');
          const buttonPair = parent ? parent.querySelector('.button-pair') : null;
          if (buttonPair) {
            buttonPair.style.marginTop = expanded ? '1em' : '1em';
          }
        };

        descPara.appendChild(document.createTextNode(' '));
        descPara.appendChild(toggle);

        // Initialize margin
        const parent = descPara.closest('li') || descPara.closest('.subscription-item');
        const buttonPair = parent ? parent.querySelector('.button-pair') : null;
        if (buttonPair && isMobile) {
          buttonPair.style.marginTop = '1em';
        }
      }
    });
  }

  window.addEventListener('load', applyShowMore);
  window.addEventListener('resize', applyShowMore);