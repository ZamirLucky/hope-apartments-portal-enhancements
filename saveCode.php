// Fallback: add a Nearby button to each existing server-rendered row
const tbody = document.getElementById('smartlockTableBody');
if (tbody) {
  [...tbody.querySelectorAll('tr')].forEach(tr => {
    const name = tr.cells?.[0]?.textContent?.trim() || '';
    // create Actions cell if it doesn't exist
    const actionsCell = tr.cells.length >= 5 ? tr.cells[4] : tr.insertCell(-1);
    actionsCell.classList.add('text-center');

    const btn = document.createElement('button');
    btn.className = 'btn btn-primary btn-sm getNearbyDevices';
    btn.dataset.name = name;
    btn.textContent = 'Nearby Devices';
    actionsCell.appendChild(btn);
  });
}


$lat = $d['lat'] ?? ($d['latitude'] ?? ($d['config']['latitude'] ?? null));
$lng = $d['lng'] ?? ($d['longitude'] ?? ($d['config']['longitude'] ?? null));

<script>
        window.deviceIndex = [
        <?php 
        if (isset($allSmartlocks['error'])) {
            echo "// Error fetching smartlocks: " . htmlspecialchars($allSmartlocks['error']);
        }
        foreach ($allSmartlocks as $d): 
            $lat = ($d['config']['latitude'] ?? null);
            $lng = ($d['config']['longitude'] ?? null);

            if (!is_numeric($lat) || !is_numeric($lng)) continue;

            $id  = json_encode($d['smartlockId'] ?? '');
            $name    = json_encode($d['name'] ?? 'Unknown');
            $status  = json_encode($d['state']['batteryCritical'] ?? 'not available');
            $charge  = json_encode($d['state']['batteryCharge'] ?? 'not available');
            $type    = json_encode($d['advancedConfig']['batteryType'] ?? 'not available');
            $serverState  = json_encode($d['serverState'] ?? '');
        ?>
        {
            smartlockId: <?= $id ?>,
            name: <?= $name ?>,
            latitude: <?= (float)$lat ?>,
            longitude: <?= (float)$lng ?>,
            status: <?= $status ?>,
            batteryCharge: <?= $charge ?>,
            batteryType: <?= $type ?>,
            isOnline: <?= $serverState ?>     
        },
        <?php endforeach; ?>
        ];
    </script>