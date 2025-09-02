document.addEventListener("DOMContentLoaded", () => {
    console.log("battery.js loaded");

    try{
        const searchInput = document.getElementById("searchInput");
        const searchButton = document.getElementById("searchButton");
        const tableBody = document.getElementById("smartlockTableBody");
        const refreshButton = document.getElementById("refreshButton");
        const paginationControls = document.getElementById("paginationControls");
        const batteryStatusColumn = document.getElementById("batteryStatusColumn");
        const batteryChargeColumn = document.getElementById("batteryChargeColumn");
        const nameColumn = document.getElementById("nameColumn");

        let originalBatteryData = Array.isArray(batteryData) ? batteryData : [];
        let filteredData = [...originalBatteryData];
        let currentPage = 1;
        const batteriesPerPage = 25;

        // Sorting state variables
        let sortBy = '';
        const sortDir = { status: 'desc', percentage: 'asc', name: 'asc' };

        // Helper functions to extract battery status and charge
        const isCritical = d => Boolean(d.state?.batteryCritical ?? d.batteryCritical);
        const getCharge = d => Number(d.state?.batteryCharge ?? d.batteryCharge ?? 0);
        const getName = d => String(d.name ?? "");

        // Function to filter the table rows based on the search input
        function filterTable() {
            const searchTerm = searchInput.value.toLowerCase(); // Get the input value and convert to lowercase for case-insensitive search
            const rows = tableBody.querySelectorAll("tr"); // Get all table rows

            // Loop through each row in the table
            rows.forEach((row) => {
                const smartlockName = row.querySelector("td").innerText.toLowerCase(); // Get the smartlock name from the first <td> in each row
                // Show or hide the row based on the search term
                if (smartlockName.includes(searchTerm)) {
                    row.style.display = ""; // Show row if it matches the search
                } else {
                    row.style.display = "none"; // Hide row if it doesn't match
                }
            });

            // re-sort after filtering
            sortData(filteredData);
            currentPage = 1;
            renderTable(filteredData, currentPage);
        }

        // Create a table row for a battery data
        function appendBatteryRow(battery) {
            try{
                const row = document.createElement("tr");

                // Device Name
                const nameCell = document.createElement("td");
                nameCell.textContent = battery.name || "";
                row.appendChild(nameCell);

                // Battery Status
                const statusCell = document.createElement("td");
                if (battery.state && battery.state.batteryCritical) {
                    statusCell.innerHTML = '<span class="badge bg-danger">Critical</span>';
                } else {
                    statusCell.innerHTML = '<span class="badge bg-success">Normal</span>';
                }
                row.appendChild(statusCell);

                // Battery Charge
                const chargeCell = document.createElement("td");
                chargeCell.textContent = (battery.state && battery.state.batteryCharge !== undefined)
                    ? battery.state.batteryCharge + "%"
                    : "Not available";
                row.appendChild(chargeCell);

                // Battery Type
                const typeCell = document.createElement("td");
                if (battery.advancedConfig && battery.advancedConfig.batteryType !== undefined) {
                    const mapping = ["Alkali", "Accumulator", "Lithium"];
                    typeCell.textContent = mapping[battery.advancedConfig.batteryType] || "Unknown";
                } else {
                    typeCell.textContent = "Not available";
                }
                row.appendChild(typeCell);

                /// Actions
                const actionsCell = document.createElement("td");
                actionsCell.classList.add("text-center");
                const nearByButton = document.createElement("button");
                nearByButton.type = "button";
                nearByButton.className = "btn btn-primary btn-sm getNearbyDevices";
                nearByButton.dataset.smartlockId = battery.smartlockId || "";
                nearByButton.dataset.name = battery.name || "";
                nearByButton.setAttribute("data-bs-toggle", "modal");
                nearByButton.setAttribute("data-bs-target", "#staticBackdrop");
                nearByButton.textContent = "Nearby";
                actionsCell.appendChild(nearByButton);
                row.appendChild(actionsCell);

                tableBody.appendChild(row);

            } catch (error) {
                console.error("Error appending battery row:", error, battery);
            }
        }

        /**
         * Renders pagination controls (Previous / Next + current page info)
         */
        function renderPaginationControls(totalBatteries, page) {
            paginationControls.innerHTML = "";

            const totalPages = Math.ceil(totalBatteries / batteriesPerPage);
            if (totalPages <= 1) return;

            // Show page info
            const pageInfo = document.createElement("span");
            pageInfo.classList.add("me-3");
            pageInfo.textContent = `Page ${page} of ${totalPages}`;

            paginationControls.appendChild(pageInfo);

            // Prev Button
            const prevButton = document.createElement("button");
            prevButton.innerText = "Previous";
            prevButton.disabled = page === 1;
            prevButton.classList.add("btn", "btn-primary", "me-2");
            prevButton.addEventListener("click", () => {
                if (currentPage > 1) {
                    currentPage--;
                    renderTable(filteredData, currentPage);
                }
            });

            // Next Button
            const nextButton = document.createElement("button");
            nextButton.innerText = "Next";
            nextButton.disabled = page === totalPages;
            nextButton.classList.add("btn", "btn-primary");
            nextButton.addEventListener("click", () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    renderTable(filteredData, currentPage);
                }
            });

            paginationControls.appendChild(prevButton);
            paginationControls.appendChild(nextButton);
        }

        /**
         * 
         */
        function renderTable(data, page) {
            tableBody.innerHTML = '';

            const startIndex = (page - 1) * batteriesPerPage;
            const endIndex = Math.min(startIndex + batteriesPerPage, data.length);
            const batteriesToDisplay = data.slice(startIndex, endIndex);

            if (batteriesToDisplay.length > 0) {
                batteriesToDisplay.forEach(battery => appendBatteryRow(battery));
            } else {
                tableBody.innerHTML = 
                    '<tr><td colspan="5" class="text-center">No Data Found</td></tr>';
            }

            // Render pagination controls
            renderPaginationControls(data.length, page);
        } 

        /**
         * Sort data by the selected column
        */
        function sortData(data) {
            if (sortBy === 'status') {
                const dir = sortDir.status;
                data.sort((a, b) => {
                    const aw = isCritical(a) ? 1 : 0;
                    const bw = isCritical(b) ? 1 : 0;
                    return dir === 'desc' ? aw - bw : bw - aw;
                });
            }
            else if (sortBy === 'percentage') {
                const dir = sortDir.percentage;
                data.sort((a, b) => {
                    const ac = getCharge(a);
                    const bc = getCharge(b);
                    return dir === 'asc' ? ac - bc : bc - ac;
                });      
            }
            else if (sortBy === 'name') {
                const dir = sortDir.name;
                data.sort((a, b) => {
                    const an = getName(a).toLowerCase();
                    const bn = getName(b).toLowerCase();
                    if (an < bn) return dir === 'asc' ? -1 : 1;
                    if (an > bn) return dir === 'asc' ? 1 : -1;
                    return 0;
                });
            }
        }


        /*
        * Event listeners for elements click
        */
        // Listen for input in the search field (real-time search)
        searchInput.addEventListener("input", filterTable);

        // Listen for click on the search button
        searchButton.addEventListener("click", filterTable);

        // Listen for click on the Battery Status column header to sort
        if (batteryStatusColumn) {
            batteryStatusColumn.style.cursor = 'pointer';

            batteryStatusColumn.addEventListener('click', () => {
                sortBy = 'status';
                sortDir.status = (sortDir.status === 'asc') ? 'desc' : 'asc';
                sortData(filteredData);
                renderTable(filteredData, currentPage);

            });
        } else {
            console.warn("Battery Status column header not found in DOM");
        }

        // Listen for click on the Battery Charge column header to sort
        if (batteryChargeColumn) {
            batteryChargeColumn.style.cursor = 'pointer';

            batteryChargeColumn.addEventListener('click', () => {
                sortBy = 'percentage';
                sortDir.percentage = (sortDir.percentage === 'asc') ? 'desc' : 'asc';
                sortData(filteredData);
                renderTable(filteredData, currentPage);

            });
        } else {
            console.warn("Battery Charge column header not found in DOM");
        }

        // Listen for click on the Name column header to sort
        if (nameColumn) {
            nameColumn.style.cursor = 'pointer';

            nameColumn.addEventListener('click', () => {
                sortBy = 'name';
                sortDir.name = (sortDir.name === 'asc') ? 'desc' : 'asc';
                sortData(filteredData);
                renderTable(filteredData, currentPage);

            });
        }

        // Listen for click on the refresh button to reload the page
        if (refreshButton) {
            refreshButton.addEventListener("click", () => {
                location.reload();
            });
        } 
        
        // Initial load
        if (originalBatteryData.length > 0) {
            
            sortData(filteredData);
            renderTable(filteredData, currentPage);
        } 
        else {
            console.warn("No valid battery data found:", originalBatteryData);
            renderTable([], 1);
        }
    } catch (error) {
        console.error('battery.js init crash:', error);
    }

    /* get array of all devices with coordinates Device - Location Utilities */
    let deviceIndex = window.deviceIndex || [];
    const findDeviceById = id => (deviceIndex || []).find(
        d => String(d.smartlockId) === String(id)
    );
    const fmtDistance = meters => (meters < 1000 ? `${Math.round(meters)} m` : `${(meters/1000).toFixed(1)} km`);
    const toPoint = d => ({ latitude: Number(d.latitude), longitude: Number(d.longitude) });

    // helpers to prettify fields in UI
    function formatBatteryStatus(val) {
        if (val === true) return '<span class="badge bg-danger">Critical</span>';
        if (val === false) return '<span class="badge bg-success">Normal</span>';
        return String(val || 'Not available');
    }
    function formatCharge(val) {
        if (val === undefined || val === null || val === 'not available') return 'Not available';
        const n = Number(val);
        return Number.isFinite(n) ? `${n}%` : `${val}`;
    }
    function formatType(val) {
        const mapping = ['Alkali','Accumulator','Lithium'];
        if (val === 'not available' || val === undefined || val === null) return 'Not available';
        const idx = Number(val);
        return Number.isFinite(idx) ? (mapping[idx] || 'Unknown') : String(val);
    }
    function escapeHtml(s) {
        return String(s)
            .replaceAll('&','&amp;')
            .replaceAll('<','&lt;')
            .replaceAll('>','&gt;')
            .replaceAll('"','&quot;')
            .replaceAll("'","&#039;");
    }
    function formatStatus(val) {
        let onlineStatus;
        if (val === 0) {
            onlineStatus = '🟢 Online';
        } else if (val === 4) {
            onlineStatus = '🔴 Offline';
        } else {
            onlineStatus = '⚪ Unknown';
        }
        return onlineStatus;
    }

    // compute shortlist of nearby devices
    function computeNearby(baseDevice, { radiusMeters = 500 } = {}) {
        const center = toPoint(baseDevice);
        const kept = [];
        for (const d of deviceIndex || []) {
            if (String(d.smartlockId) === String(baseDevice.smartlockId)) continue;
            const p = toPoint(d);
            if (geolib.isPointWithinRadius(p, center, radiusMeters)) {
            const distance = geolib.getDistance(p, center);
            kept.push({ ...d, distance });
            }
        }
        kept.sort((a, b) => a.distance - b.distance);
        return kept;
    }

    // render results into the modal
    function renderNearbyList(rows, baseDevice, radiusMeters) {
        const list = document.getElementById('nearbyDevicesList');

        if (!list) return;
        list.innerHTML = '';

        if (!rows.length) {
            list.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-danger py-4">
                        No devices within ${fmtDistance(radiusMeters)}. Try a larger radius.
                    </td>
                </tr>
            `;
            return;
        }

        rows.forEach(d => {
            const item = document.createElement('tr');

            const url = new URL(`https://www.google.com/maps/dir/`);
            url.searchParams.set("api", "1");
            url.searchParams.set("origin", `${baseDevice.latitude},${baseDevice.longitude}`);
            url.searchParams.set("destination", `${d.latitude},${d.longitude}`);
            url.searchParams.set("travelmode", "walking");
            const mapUrl = url.toString();

            const isCritical = d.status === true || String(d.status).toLowerCase() === 'critical';
            const isOffline  = Number(d.isOnline) === 4; 
            const alertState = isCritical || isOffline;
            const btnClass = alertState ? 'btn btn-sm btn-outline-danger' : 'btn btn-sm btn-outline-primary';

            item.innerHTML = `
                <td>${escapeHtml(d.name)}</td>
                <td>${formatBatteryStatus(d.status)}</td>
                <td>${escapeHtml(formatCharge(d.batteryCharge))}</td>
                <td>${escapeHtml(formatType(d.batteryType))}</td>
                <td>${escapeHtml(formatStatus(d.isOnline))}</td>
                <td><a class="${btnClass}" 
                    target="_blank" 
                    rel="noopener" 
                    href="${mapUrl}">Map</a>
                    <p class="small text-muted text-secondary">${fmtDistance(d.distance)}</p>
                </td>
            `;
            list.appendChild(item);
        });
    }

    // track the last clicked base device
    let lastBaseDevice = null;

    // event delegation for dynamically created "Nearby" buttons
    document.body.addEventListener("click", function(event) {
        if (event.target && event.target.classList.contains("getNearbyDevices")) {
            const smartlockId = event.target.dataset.smartlockId;
            const name = event.target.dataset.name || "Unknown";
            const modalTitle = document.getElementById("originalDeviceNameBadge");
            modalTitle.textContent = `Original: ${name}`;

            // look up origin in deviceIndex
            const baseDevice = findDeviceById(smartlockId);
            lastBaseDevice = baseDevice;
            const list = document.getElementById('nearbyDevicesList');

            if (!baseDevice) {
                if (list) list.innerHTML = `<div class="alert alert-warning mb-0">
                Base device not found. Cannot compute nearby devices.
                </div>`;
                return;
            }

            if (!Number.isFinite(baseDevice?.latitude) || !Number.isFinite(baseDevice?.longitude)) {
                if (list) list.innerHTML = `<div class="alert alert-warning mb-0">
                Missing coordinates for this device. Please set latitude/longitude and try again.
                </div>`;
                return;
            }

            // read selected radius
            const checked = document.querySelector('input[name="radius"]:checked');
            const radiusMeters = parseInt(checked?.value || '1000', 10);

            // compute & render
            const devicesInRange = computeNearby(baseDevice, { radiusMeters});
            renderNearbyList(devicesInRange, baseDevice, radiusMeters);
        }
    });

    // Recompute nearby when radius option changes
    document.querySelectorAll('input[name="radius"]').forEach(el => {
        el.addEventListener('change', () => {
            if (!lastBaseDevice || !Number.isFinite(lastBaseDevice?.latitude) || !Number.isFinite(lastBaseDevice?.longitude)) return;
            const radiusMeters = parseInt(document.querySelector('input[name="radius"]:checked')?.value || '1000', 10);
            const devicesInRange = computeNearby(lastBaseDevice, { radiusMeters});
            renderNearbyList(devicesInRange, lastBaseDevice, radiusMeters);
        });
    });

});

// Add a click event listener to the button with ID 'getSmartlockData'
// document.getElementById("getSmartlockData").addEventListener("click", async function () {
//     try {
//         // Fetch the smartlock data from the PHP backend using GET request
//         const response = await fetch("../../app/controllers/BatteryController.php", {
//             method: "GET"
//         });

//         // Convert the response to JSON format
//         const data = await response.json();

//         // Get the 'result' div where data will be displayed
//         let resultDiv = document.getElementById("result");
//         resultDiv.innerHTML = ""; // Clear previous results

//         // Handle cases where the server returns an error
//         if (data.error) {
//             resultDiv.innerHTML = `Error: ${data.error}`;
//             return;
//         }

//         // If no devices are found, display a message
//         if (data.length === 0) {
//             resultDiv.innerHTML = "No devices found.";
//         } else {
//             // If data is returned, display each smartlock's information
//             data.forEach(smartlock => {
//                 let smartlockInfo = `
//                     <div class="smartlock-card mb-4 p-3 border rounded shadow-sm">
//                         <h4>Smartlock: ${smartlock.name}</h4>
//                         <p><strong>Battery Status:</strong> ${smartlock.state.batteryCritical ? "Critical" : "Normal"} (${smartlock.state.batteryCharge}%)</p>
//                         <p><strong>Device State:</strong> ${smartlock.state.state}</p>
//                     </div>
//                 `;
//                 resultDiv.innerHTML += smartlockInfo;
//             });
//         }
//     } catch (error) {
//         // Handle any errors that occur during fetch
//         console.error("Error:", error);
//         document.getElementById("result").innerHTML = "An error occurred while fetching the devices.";
//     }
// });
