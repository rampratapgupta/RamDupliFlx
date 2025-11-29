document.addEventListener('DOMContentLoaded', () => {
    // Login Logic
    const loginOverlay = document.getElementById('login-overlay');
    const loginBtn = document.getElementById('login-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginError = document.getElementById('login-error');
    const userMenuBtn = document.getElementById('userMenuBtn');
    const pathInput = document.querySelector('.path-input');

    function handleLogin(e) {
        if (e) e.preventDefault();

        try {
            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();

            if (username && password) {
                // Simple validation (allow any non-empty credentials for now)

                // Force hide immediately to test, then animate
                loginOverlay.style.opacity = '0';
                loginOverlay.style.pointerEvents = 'none';

                setTimeout(() => {
                    loginOverlay.style.display = 'none';
                    loginOverlay.style.zIndex = '-1'; // Ensure it's behind everything
                    loginOverlay.style.pointerEvents = 'auto'; // Reset for next time (if shown again)
                }, 400);

                // Update User UI
                document.querySelector('.status-bar').textContent = `Welcome, ${username}!`;

                // Update User Button Tooltip
                if (userMenuBtn) userMenuBtn.title = `User: ${username}`;
                console.log('Login successful');
            } else {
                loginError.textContent = 'Please enter both username and password';
                // Shake animation effect
                const loginCard = document.querySelector('.login-card');
                loginCard.style.transform = 'translateX(5px)';
                setTimeout(() => {
                    loginCard.style.transform = 'translateX(-5px)';
                    setTimeout(() => {
                        loginCard.style.transform = 'translateY(0)';
                    }, 100);
                }, 100);
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('An error occurred during login: ' + error.message);
        }
    }

    if (loginBtn) {
        loginBtn.addEventListener('click', handleLogin);
    }

    // Handle Enter key in password field
    if (passwordInput) {
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleLogin();
            }
        });
    }

    // Password Toggle Logic
    const togglePassword = document.getElementById('togglePassword');
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);

            // Toggle icon
            if (type === 'text') {
                togglePassword.textContent = '🫣'; // Open/Peeking eye for visible
            } else {
                togglePassword.textContent = '👁️'; // Normal eye for hidden
            }
        });
    }

    // Focus username on load
    if (usernameInput) {
        setTimeout(() => usernameInput.focus(), 500);
    }

    // User dropdown functionality
    const userDropdown = document.getElementById('userDropdown');

    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            userDropdown.classList.remove('show');
        });

        // Prevent dropdown from closing when clicking inside it
        userDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        // Dropdown Items Logic
        const dropdownItems = userDropdown.querySelectorAll('.dropdown-item');

        dropdownItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const text = item.textContent.trim();

                // Close dropdown after selection
                userDropdown.classList.remove('show');

                if (text.includes('Logout')) {
                    // Logout Logic
                    document.querySelector('.status-bar').textContent = 'Logging out...';

                    setTimeout(() => {
                        // Reset UI
                        if (usernameInput) usernameInput.value = '';
                        if (passwordInput) passwordInput.value = '';

                        // Clear file selection
                        if (pathInput) pathInput.value = '';
                        window.selectedFiles = null;
                        const tableBody = document.querySelector('tbody');
                        if (tableBody) tableBody.innerHTML = '<!-- Empty state -->';

                        // Show Login Overlay
                        if (loginOverlay) {
                            loginOverlay.style.display = 'flex';
                            setTimeout(() => {
                                loginOverlay.style.opacity = '1';
                            }, 10);
                        }

                        document.querySelector('.status-bar').textContent = 'Ready';
                    }, 500);
                } else if (text.includes('Profile')) {
                    const profileModal = document.getElementById('profile-modal');
                    const profileUsername = document.getElementById('profile-username');
                    if (profileModal) {
                        if (profileUsername && usernameInput) {
                            profileUsername.textContent = usernameInput.value || 'User';
                        }
                        openModal(profileModal);
                        document.querySelector('.status-bar').textContent = 'Viewing Profile';
                    }
                } else if (text.includes('Settings')) {
                    const settingsModal = document.getElementById('settings-modal');
                    if (settingsModal) {
                        openModal(settingsModal);
                        document.querySelector('.status-bar').textContent = 'Viewing Settings';
                    }
                } else if (text.includes('Help')) {
                    const helpModal = document.getElementById('help-modal');
                    if (helpModal) {
                        openModal(helpModal);
                        document.querySelector('.status-bar').textContent = 'Viewing Help';
                    }
                }
            });
        });

        // Modal Logic
        const closeButtons = document.querySelectorAll('.close-modal-btn');
        const modals = document.querySelectorAll('.modal-overlay');

        function openModal(modal) {
            modal.style.display = 'flex';
            // Small delay to allow display:flex to apply before opacity transition
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);
        }

        function closeModal(modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300); // Match transition duration
        }

        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const modal = btn.closest('.modal-overlay');
                if (modal) closeModal(modal);
            });
        });

        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal(modal);
                }
            });
        });
    }

    // Mode tracking
    let currentMode = 'directory'; // default: directory, single-file, search

    // Mode button interaction
    const modeButtons = document.querySelectorAll('.mode-btn');
    const searchInputGroup = document.getElementById('search-input-group');

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            modeButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked
            btn.classList.add('active');

            // Update current mode
            const btnId = btn.id;
            if (btnId === 'btn-directory-mode') {
                currentMode = 'directory';
                searchInputGroup.style.display = 'none';
            } else if (btnId === 'btn-single-file-mode') {
                currentMode = 'single-file';
                searchInputGroup.style.display = 'none';
            } else if (btnId === 'btn-search-mode') {
                currentMode = 'search';
                searchInputGroup.style.display = 'block';
            }

            // Update status bar
            const modeName = btn.querySelector('span').textContent;
            document.querySelector('.status-bar').textContent = `Switched to ${modeName}`;
        });
    });

    // Navbar Browse button functionality
    const btnBrowse = document.getElementById('btnBrowse');
    const btnFind = document.getElementById('btnFind');
    const btnData = document.getElementById('btnData');
    const btnClear = document.getElementById('btnClear');
    const btnExport = document.getElementById('btnExport');



    if (btnBrowse) {
        btnBrowse.addEventListener('click', () => {
            // Create file input element
            const fileInput = document.createElement('input');
            fileInput.type = 'file';

            // Configure based on mode
            if (currentMode === 'directory') {
                fileInput.webkitdirectory = true;
                fileInput.multiple = true;
            } else if (currentMode === 'single-file') {
                fileInput.accept = '.xlsx,.xls,.csv';
                fileInput.multiple = false;
            } else if (currentMode === 'search') {
                // For search mode, allow file selection
                fileInput.webkitdirectory = true;
                fileInput.multiple = true;
            }

            // Handle file selection
            fileInput.addEventListener('change', (e) => {
                const files = Array.from(e.target.files);
                if (files.length > 0) {
                    if (currentMode === 'directory') {
                        pathInput.value = files[0].webkitRelativePath.split('/')[0] || 'Selected Folder';
                        document.querySelector('.status-bar').textContent = `${files.length} files selected`;
                    } else {
                        pathInput.value = files[0].name;
                        document.querySelector('.status-bar').textContent = 'File selected';
                    }

                    // Store files for processing
                    window.selectedFiles = files;
                }
            });

            // Trigger file dialog
            fileInput.click();
        });
    }

    // Sidebar Browse button interaction
    const browseBtn = document.querySelector('.browse-btn');

    if (browseBtn) {
        browseBtn.addEventListener('click', () => {
            // Trigger the navbar browse button
            if (btnBrowse) btnBrowse.click();
        });
    }

    // Navbar buttons functionality
    // Note: btnBrowse, btnFind, etc. are already defined above if I am replacing the whole block.
    // However, looking at the previous view_file, I see I am replacing from line 270.
    // The definitions of btnBrowse etc. were supposed to be BEFORE this block.
    // Let me check where I am inserting.
    // Ah, I need to make sure I am not duplicating code or missing definitions.
    // The previous replacement attempt was at line 278.
    // I will replace from line 270 to the end.

    // File Filter Change Listener
    const fileFilter = document.getElementById('file-filter');
    if (fileFilter) {
        fileFilter.addEventListener('change', () => {
            const filterName = fileFilter.value;
            const footerRight = document.querySelector('.footer-right');
            if (footerRight) {
                // Update Filter text in footer (assuming format "Mode: ... Filter: ... Files: ...")
                const currentText = footerRight.textContent;
                if (currentText.includes('Filter:')) {
                    footerRight.textContent = currentText.replace(/Filter: \w+/, `Filter: ${filterName}`);
                }
            }
        });
    }

    // Find Button - Duplicate Detection / Search
    if (btnFind) {
        btnFind.addEventListener('click', async () => {
            if (!window.selectedFiles || window.selectedFiles.length === 0) {
                document.querySelector('.status-bar').textContent = 'Please select files first (Browse button)';
                return;
            }

            // Apply Filter
            const filterVal = fileFilter ? fileFilter.value : 'all';
            const filesToProcess = Array.from(window.selectedFiles).filter(file => {
                const name = file.name;
                const isExcel = name.endsWith('.xlsx') || name.endsWith('.xls');
                const isCsv = name.endsWith('.csv');

                // Must be a data file
                if (!isExcel && !isCsv) return false;

                if (filterVal === 'all') return true;
                if (filterVal === 'csv') return isCsv;
                if (filterVal === 'xlsx') return isExcel;
                if (filterVal === 'input') return name.includes('input');
                if (filterVal === 'Camera') return name.includes('Camera');

                return true;
            });

            if (filesToProcess.length === 0) {
                document.querySelector('.status-bar').textContent = `No files match filter "${filterVal}"`;
                return;
            }

            const tableBody = document.querySelector('tbody');
            const circle = document.querySelector('.circular-progress');
            const percentageText = document.querySelector('.percentage');
            const statusText = document.querySelector('.status-text');

            // Check if we're in Search Mode
            if (currentMode === 'search') {
                // Get search term from input field
                const searchInput = document.getElementById('search-input');
                const searchTerm = searchInput.value.trim();

                if (!searchTerm) {
                    document.querySelector('.status-bar').textContent = 'Please enter search text first';
                    return;
                }

                document.querySelector('.status-bar').textContent = `Searching for "${searchTerm}"...`;
                tableBody.innerHTML = '<tr><td colspan="11" style="text-align:center;">Searching...</td></tr>';

                try {
                    updateProgress(1, 'Starting search...', circle, percentageText, statusText);

                    const searchResults = [];
                    let filesProcessed = 0;
                    let rowsProcessed = 0;
                    const totalFiles = filesToProcess.length;

                    // Read and search filtered files
                    for (const file of filesToProcess) {
                        const currentProgress = Math.min(10 + (filesProcessed / totalFiles) * 80, 90);
                        updateProgress(currentProgress, `Searching ${file.name}...`, circle, percentageText, statusText);

                        const data = await readExcelFile(file);

                        // Search in this file
                        data.forEach((row, rowIndex) => {
                            if (!row || row.length === 0) return;

                            row.forEach((cellValue, colIndex) => {
                                if (!cellValue) return;

                                const cellStr = String(cellValue).toLowerCase();
                                if (cellStr.includes(searchTerm.toLowerCase())) {
                                    searchResults.push({
                                        fileName: file.name,
                                        filePath: file.webkitRelativePath || file.name,
                                        cellValue: cellValue,
                                        cellLocation: `R${rowIndex + 1}C${colIndex + 1}`,
                                        columnName: `Column ${colIndex + 1}`,
                                        matchingCell: searchTerm,
                                        matchingLocation: 'Search Query',
                                        matchingColumn: '-',
                                        similarity: '100%',
                                        matchingFile: 'User Input',
                                        matchingCellPath: '-'
                                    });
                                }
                            });
                        });

                        filesProcessed++;
                        rowsProcessed += data.length;
                        await new Promise(resolve => setTimeout(resolve, 50));
                    }

                    updateProgress(95, 'Preparing results...', circle, percentageText, statusText);
                    await new Promise(resolve => setTimeout(resolve, 100));

                    // Display search results
                    displayDuplicates(searchResults);

                    // Update statistics
                    document.querySelectorAll('.stat-row span')[1].textContent = filesProcessed;
                    document.querySelectorAll('.stat-row span')[3].textContent = rowsProcessed;
                    document.querySelectorAll('.stat-row span')[5].textContent = searchResults.length;

                    updateProgress(100, 'Complete', circle, percentageText, statusText);
                    document.querySelector('.status-bar').textContent = `Found ${searchResults.length} matches for "${searchTerm}"`;

                    setTimeout(() => {
                        updateProgress(0, 'Ready', circle, percentageText, statusText);
                    }, 2000);

                } catch (error) {
                    console.error('Error searching files:', error);
                    tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center;color:red;">Error: ${error.message}</td></tr>`;
                    document.querySelector('.status-bar').textContent = 'Error searching files';
                    updateProgress(0, 'Error', circle, percentageText, statusText);
                }
                return;
            }

            // Normal duplicate detection mode
            document.querySelector('.status-bar').textContent = 'Starting duplicate search...';
            tableBody.innerHTML = '<tr><td colspan="11" style="text-align:center;">Processing...</td></tr>';

            try {
                const allData = [];
                let filesProcessed = 0;
                let rowsProcessed = 0;
                const totalFiles = filesToProcess.length;

                // Initialize progress
                updateProgress(1, 'Starting...', circle, percentageText, statusText);

                let currentProgress = 1;

                // Read all filtered files
                for (const file of filesToProcess) {
                    // Update progress for file reading
                    currentProgress = Math.min(30 + (filesProcessed / totalFiles) * 40, 70);
                    updateProgress(currentProgress, `Reading ${file.name}...`, circle, percentageText, statusText);

                    const data = await readExcelFile(file);
                    allData.push({
                        fileName: file.name,
                        filePath: file.webkitRelativePath || file.name,
                        data: data
                    });
                    filesProcessed++;
                    rowsProcessed += data.length;

                    // Small delay to show progress
                    await new Promise(resolve => setTimeout(resolve, 100));
                }

                // Update progress for duplicate finding
                updateProgress(75, 'Finding duplicates...', circle, percentageText, statusText);
                await new Promise(resolve => setTimeout(resolve, 200));

                // Find duplicates
                const duplicates = findDuplicates(allData);

                // Store duplicates for export
                window.lastDuplicates = duplicates;

                // Update progress for displaying results
                updateProgress(90, 'Preparing results...', circle, percentageText, statusText);
                await new Promise(resolve => setTimeout(resolve, 200));

                // Display results
                displayDuplicates(duplicates);

                // Update statistics
                document.querySelectorAll('.stat-row span')[1].textContent = filesProcessed;
                document.querySelectorAll('.stat-row span')[3].textContent = rowsProcessed;
                document.querySelectorAll('.stat-row span')[5].textContent = duplicates.length;

                // Complete progress
                updateProgress(100, 'Complete', circle, percentageText, statusText);

                if (duplicates.length > 0) {
                    document.querySelector('.status-bar').textContent = 'Duplicate Data Found';
                } else {
                    document.querySelector('.status-bar').textContent = 'No Duplicate Data Found';
                }

                // Reset progress after 2 seconds
                setTimeout(() => {
                    updateProgress(0, 'Ready', circle, percentageText, statusText);
                }, 2000);

            } catch (error) {
                console.error('Error processing files:', error);
                tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center;color:red;">Error: ${error.message}</td></tr>`;
                document.querySelector('.status-bar').textContent = 'Error processing files';
                updateProgress(0, 'Error', circle, percentageText, statusText);
            }
        });
    }

    // Data Button (Copy All)
    if (btnData) {
        btnData.addEventListener('click', () => {
            if (!window.lastDuplicates || window.lastDuplicates.length === 0) {
                document.querySelector('.status-bar').textContent = 'No data to copy';
                alert('No duplicate data found to copy.');
                return;
            }

            // Format data as TSV (Tab Separated Values) for Excel
            const headers = [
                "File Name", "File Path", "Cell Value", "Cell Location", "Column Name",
                "Matching Cell", "Matching Location", "Matching Column", "Similarity",
                "Matching File", "Matching Cell Path"
            ];

            const rows = window.lastDuplicates.map(dup => [
                dup.fileName,
                dup.filePath,
                dup.cellValue,
                dup.cellLocation,
                dup.columnName,
                dup.matchingCell,
                dup.matchingLocation,
                dup.matchingColumn,
                dup.similarity,
                dup.matchingFile,
                dup.matchingCellPath
            ]);

            const tsvContent = [
                headers.join('\t'),
                ...rows.map(row => row.join('\t'))
            ].join('\n');

            navigator.clipboard.writeText(tsvContent).then(() => {
                document.querySelector('.status-bar').textContent = 'Copied all data to clipboard!';
            }).catch(err => {
                console.error('Failed to copy: ', err);
                document.querySelector('.status-bar').textContent = 'Failed to copy data';
            });
        });
    }

    // Clear Button
    if (btnClear) {
        btnClear.addEventListener('click', () => {
            pathInput.value = '';
            window.selectedFiles = null;
            const tableBody = document.querySelector('tbody');
            tableBody.innerHTML = '<!-- Empty state -->';
            document.querySelector('.status-bar').textContent = 'Clear Button Clicked - All data cleared';
        });
    }

    // Export Button
    if (btnExport) {
        btnExport.addEventListener('click', () => {
            if (!window.lastDuplicates || window.lastDuplicates.length === 0) {
                document.querySelector('.status-bar').textContent = 'No data to export';
                alert('No duplicate data found to export.');
                return;
            }

            document.querySelector('.status-bar').textContent = 'Exporting data...';

            try {
                // Create a new workbook
                const wb = XLSX.utils.book_new();

                // Convert data to worksheet
                const ws = XLSX.utils.json_to_sheet(window.lastDuplicates);

                // Add worksheet to workbook
                XLSX.utils.book_append_sheet(wb, ws, "Duplicates");

                // Generate file name with timestamp
                const date = new Date();
                const timestamp = date.toISOString().replace(/[:.]/g, '-').slice(0, 19);
                const fileName = `duplicate_data_${timestamp}.xlsx`;

                // Write file
                XLSX.writeFile(wb, fileName);

                document.querySelector('.status-bar').textContent = `Exported to ${fileName}`;
            } catch (error) {
                console.error('Export error:', error);
                document.querySelector('.status-bar').textContent = 'Error exporting data';
                alert('Failed to export data: ' + error.message);
            }
        });
    }

    // Double-click to edit/copy logic for table cells
    const tableBody = document.querySelector('tbody');
    if (tableBody) {
        tableBody.addEventListener('dblclick', (e) => {
            const cell = e.target.closest('td');
            if (cell) {
                // Make editable
                cell.contentEditable = true;
                cell.focus();

                // Select all text in the cell for easy copying
                const range = document.createRange();
                range.selectNodeContents(cell);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);

                // Handle blur (focus lost) to stop editing
                cell.addEventListener('blur', () => {
                    cell.contentEditable = false;
                    window.getSelection().removeAllRanges(); // Deselect
                }, { once: true });

                // Handle Enter key to stop editing
                cell.addEventListener('keydown', (evt) => {
                    if (evt.key === 'Enter') {
                        evt.preventDefault();
                        cell.blur();
                    }
                }, { once: true });
            }
        });
    }

    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Dark Mode Logic
    const darkModeToggle = document.getElementById('darkModeToggle');

    // Check for saved preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) darkModeToggle.checked = true;
    }

    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', () => {
            if (darkModeToggle.checked) {
                document.body.classList.add('dark-mode');
                localStorage.setItem('theme', 'dark');
            } else {
                document.body.classList.remove('dark-mode');
                localStorage.setItem('theme', 'light');
            }
        });
    }

    // Simulate progress
    let progress = 0;
    const circle = document.querySelector('.circular-progress');
    const percentageText = document.querySelector('.percentage');
    const statusText = document.querySelector('.status-text');

    // Helper Functions

    function updateProgress(percent, status, circle, percentageText, statusText) {
        const angle = percent * 3.6;
        circle.style.background = `conic-gradient(#4d5bf9 ${angle}deg, #cadcff ${angle}deg)`;
        percentageText.textContent = `${Math.round(percent)}%`;
        statusText.textContent = status;
    }

    function readExcelFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                    resolve(jsonData);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = (error) => reject(error);
            reader.readAsArrayBuffer(file);
        });
    }

    function findDuplicates(allData) {
        const duplicates = [];
        const seenCells = new Map(); // Map<cellValue, {fileName, location, ...}>

        allData.forEach(fileData => {
            fileData.data.forEach((row, rowIndex) => {
                if (!row || row.length === 0) return;
                row.forEach((cellValue, colIndex) => {
                    if (!cellValue) return;
                    const cellStr = String(cellValue).trim();
                    if (!cellStr) return;

                    const key = cellStr.toLowerCase();
                    const location = `R${rowIndex + 1}C${colIndex + 1}`;
                    const columnName = `Column ${colIndex + 1}`;

                    if (seenCells.has(key)) {
                        const original = seenCells.get(key);
                        duplicates.push({
                            fileName: fileData.fileName,
                            filePath: fileData.filePath,
                            cellValue: cellStr,
                            cellLocation: location,
                            columnName: columnName,
                            matchingCell: original.cellValue,
                            matchingLocation: original.location,
                            matchingColumn: original.columnName,
                            similarity: '100%',
                            matchingFile: original.fileName,
                            matchingCellPath: original.filePath
                        });
                    } else {
                        seenCells.set(key, {
                            fileName: fileData.fileName,
                            filePath: fileData.filePath,
                            cellValue: cellStr,
                            location: location,
                            columnName: columnName
                        });
                    }
                });
            });
        });
        return duplicates;
    }

    function displayDuplicates(duplicates) {
        const tableBody = document.querySelector('tbody');
        if (!tableBody) return;

        tableBody.innerHTML = '';

        if (duplicates.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="11" style="text-align:center;">No duplicates found</td></tr>';
            return;
        }

        duplicates.forEach(dup => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${dup.fileName}</td>
                <td>${dup.filePath}</td>
                <td>${dup.cellValue}</td>
                <td>${dup.cellLocation}</td>
                <td>${dup.columnName}</td>
                <td>${dup.matchingCell}</td>
                <td>${dup.matchingLocation}</td>
                <td>${dup.matchingColumn}</td>
                <td>${dup.similarity}</td>
                <td>${dup.matchingFile}</td>
                <td>${dup.matchingCellPath}</td>
            `;
            tableBody.appendChild(row);
        });
    }

});
