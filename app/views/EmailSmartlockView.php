<?php
// app/views/EmailSmartlockView.php

require_once '../controllers/SmartlockController.php';
require_once '../../config/config.php';
require_once '../controllers/LoginController.php';

// Check session
$loginController = new LoginController();
if (!$loginController->isLoggedIn()) {
    header('Location: LoginView.php');
    exit();
}

$controller = new SmartlockController();
$smartlockJson = $controller->fetchSmartlockDataAsJson();
$smartlockArray = json_decode($smartlockJson, true);

// Filter in PHP: only items that have '@' in accountEmail
$emailData = [];
if (is_array($smartlockArray)) {
    foreach ($smartlockArray as $item) {
        // Check if 'accountEmail' exists and contains '@'
        if (!empty($item['accountEmail']) && strpos($item['accountEmail'], '@') !== false) {
            $emailData[] = $item;
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Email-Based Smartlocks</title>

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet"
          integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"
          crossorigin="anonymous">
    <link rel="stylesheet" href="../../public/css/styles.css">
</head>
<body>
    <?php include '../views/nav.php'; ?>

    <div class="container mt-5">
        <h2>Email-Based Smartlocks</h2>

        <div class="table-responsive mb-5">
            <table class="table table-bordered">
                <thead class="table-success">
                    <tr>
                        <th>Device Name</th>
                        <th>Email (User Name)</th>
                        <th class="text-center">Creation Date</th>
                        <th class="text-center">Allowed From</th>
                        <th class="text-center">Allowed Until</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <?php if (empty($emailData)): ?>
                        <tr>
                            <td colspan="5" class="text-center text-muted">
                                No smartlocks with email found.
                            </td>
                        </tr>
                    <?php else: ?>
                        <?php foreach ($emailData as $row): ?>
                            <tr>
                                <td><?php echo $row['deviceName'] ?? 'N/A'; ?></td>
                                <td><?php echo $row['accountEmail'] ?? 'N/A'; ?></td>
                                <td class="text-center"><?php echo $row['creationDate'] ?? 'N/A'; ?></td>
                                <td class="text-center"><?php echo $row['allowedFromDate'] ?? 'N/A'; ?></td>
                                <td class="text-center"><?php echo $row['allowedUntilDate'] ?? 'N/A'; ?></td>
                            </tr>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
        <!-- Pagination Controls -->
        <div id="paginationControls" class="mt-3 d-flex justify-content-center align-items-center"></div>
    </div>
</body>
</html>

<script>
    // Pagination logic
    (function () {
        const emailAccountPerPage = 25;
        const tableBody   = document.getElementById('tableBody');
        const rows    = Array.from(tableBody.querySelectorAll('tr'));
        const paginationControls   = document.getElementById('paginationControls');

        if (!rows.length) { paginationControls.innerHTML = ''; return; }

        let page = 1;
        const totalPages = Math.ceil(rows.length / emailAccountPerPage);

        function show(p) {
            page = Math.min(Math.max(1, p), totalPages);
            rows.forEach((tr, i) => {
            const inPage = i >= (page - 1) * emailAccountPerPage && i < page * emailAccountPerPage;
            tr.style.display = inPage ? '' : 'none';
            });
            renderpaginationControls();
        }

        function renderpaginationControls() {
            paginationControls.innerHTML = '';

            // Show page info
            const pageInfo = document.createElement("span");
            pageInfo.classList.add("me-3");
            pageInfo.textContent = `Page ${page} of ${totalPages}`;

            paginationControls.appendChild(pageInfo);

            const prev = document.createElement('button');
            prev.textContent = 'Previous';
            prev.className = 'btn btn-primary me-2';
            prev.disabled = page === 1;
            prev.onclick = () => show(page - 1);

            const next = document.createElement('button');
            next.textContent = 'Next';
            next.className = 'btn btn-primary';
            next.disabled = page === totalPages;
            next.onclick = () => show(page + 1);

            paginationControls.append(prev, next);
        }

        show(1);
    })();

</script>
