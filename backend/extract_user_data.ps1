# Script to extract all data for demo@example.com from the database
$outputFile = "dump_data.txt"
$userId = 1
$userEmail = "demo@example.com"

# Clear the output file
"" | Out-File -FilePath $outputFile -Encoding UTF8

# Function to execute SQL and append to file
function Execute-SQL {
    param(
        [string]$query,
        [string]$title
    )
    
    "=" * 80 | Out-File -FilePath $outputFile -Append -Encoding UTF8
    $title | Out-File -FilePath $outputFile -Append -Encoding UTF8
    "=" * 80 | Out-File -FilePath $outputFile -Append -Encoding UTF8
    "" | Out-File -FilePath $outputFile -Append -Encoding UTF8
    
    $result = docker exec -i sqlserver-local /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "YourStrong@Passw0rd" -d insight_advantage -C -Q $query
    $result | Out-File -FilePath $outputFile -Append -Encoding UTF8
    "" | Out-File -FilePath $outputFile -Append -Encoding UTF8
}

Write-Host "Extracting all data for user: $userEmail (ID: $userId)"

# 1. Users table
Execute-SQL "SELECT * FROM users WHERE id = $userId" "1. USER PROFILE DATA"

# 2. Consultant Profile
Execute-SQL "SELECT * FROM consultant_profiles WHERE user_id = $userId" "2. CONSULTANT PROFILE DATA"

# 3. Organization Profile (if exists)
Execute-SQL "SELECT * FROM organization_profiles WHERE user_id = $userId" "3. ORGANIZATION PROFILE DATA"

# 4. Portfolio/Portfolios
Execute-SQL "SELECT * FROM portfolio WHERE user_id = $userId" "4. PORTFOLIO DATA (OLD TABLE)"
Execute-SQL "SELECT * FROM portfolios WHERE user_id = $userId" "5. PORTFOLIOS DATA (NEW TABLE)"

# 5. Consultant Availability
Execute-SQL "SELECT * FROM consultant_availability WHERE consultant_id = $userId" "6. CONSULTANT AVAILABILITY DATA"

# 6. Calendar Availability
Execute-SQL "SELECT * FROM calendar_availability WHERE user_id = $userId" "7. CALENDAR AVAILABILITY DATA"

# 7. Blocked Dates
Execute-SQL "SELECT * FROM blocked_dates WHERE consultant_id = $userId" "8. BLOCKED DATES DATA"

# 8. Consulting Requests (as consultant)
Execute-SQL "SELECT * FROM consulting_requests WHERE consultant_id = $userId" "9. CONSULTING REQUESTS (AS CONSULTANT)"

# 9. Consulting Requests (as client)
Execute-SQL "SELECT * FROM consulting_requests WHERE client_id = $userId" "10. CONSULTING REQUESTS (AS CLIENT)"

# 10. Request Applications
Execute-SQL "SELECT * FROM request_applications WHERE consultant_id = $userId" "11. REQUEST APPLICATIONS"

# 11. Contracts
Execute-SQL "SELECT * FROM contracts WHERE consultant_id = $userId OR client_id = $userId" "12. CONTRACTS DATA"

# 12. Proposals
Execute-SQL "SELECT * FROM proposals WHERE consultant_id = $userId OR client_id = $userId" "13. PROPOSALS DATA"

# 13. Project Milestones
Execute-SQL "SELECT pm.* FROM project_milestones pm INNER JOIN contracts c ON pm.contract_id = c.id WHERE c.consultant_id = $userId OR c.client_id = $userId" "14. PROJECT MILESTONES DATA"

# 14. Invoices
Execute-SQL "SELECT * FROM invoices WHERE consultant_id = $userId OR client_id = $userId" "15. INVOICES DATA"

# 15. Reviews (as reviewer)
Execute-SQL "SELECT * FROM reviews WHERE reviewer_id = $userId" "16. REVIEWS GIVEN BY USER"

# 16. Reviews (as reviewee)
Execute-SQL "SELECT * FROM reviews WHERE reviewee_id = $userId" "17. REVIEWS RECEIVED BY USER"

# 17. Messages and Conversations
Execute-SQL "SELECT * FROM conversations WHERE participant1_id = $userId OR participant2_id = $userId" "18. CONVERSATIONS DATA"
Execute-SQL "SELECT m.* FROM messages m INNER JOIN conversations c ON m.conversation_id = c.id WHERE c.participant1_id = $userId OR c.participant2_id = $userId" "19. MESSAGES DATA"

# 18. Notifications
Execute-SQL "SELECT * FROM notifications WHERE user_id = $userId" "20. NOTIFICATIONS DATA"

# 19. User Subscriptions
Execute-SQL "SELECT * FROM user_subscriptions WHERE user_id = $userId" "21. USER SUBSCRIPTIONS DATA"

# 20. Token Blacklists
Execute-SQL "SELECT * FROM token_blacklists WHERE user_id = $userId" "22. TOKEN BLACKLISTS DATA"
Execute-SQL "SELECT * FROM TokenBlacklists WHERE user_id = $userId" "23. TOKEN BLACKLISTS DATA (ALTERNATE TABLE)"

Write-Host "Data extraction completed. Check $outputFile for all data."
