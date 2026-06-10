-- AdminBanGUIServer (FIXED VERSION)
-- Place this in ServerScriptService
-- NOW PROPERLY SYNCS WITH ANTI-EXPLOIT SYSTEM

local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

-- USE THE SAME DATASTORE AS THE ANTI-EXPLOIT SYSTEM
local EXPLOIT_DATA_STORE = DataStoreService:GetDataStore("AntiExploit_V1")

--------------------------------------------------
-- ADMIN LIST (Must match client-side)
--------------------------------------------------
local ADMINS = {
	4867664498,
	1209997812,
	457386510
}

-- Check if player is admin
local function isAdmin(player)
	for _, adminId in ipairs(ADMINS) do
		if player.UserId == adminId then
			return true
		end
	end
	return false
end

--------------------------------------------------
-- CREATE REMOTES
--------------------------------------------------
local function getOrCreateRemote(name, className)
	local remote = ReplicatedStorage:FindFirstChild(name)
	if not remote then
		if className == "RemoteFunction" then
			remote = Instance.new("RemoteFunction")
		else
			remote = Instance.new("RemoteEvent")
		end
		remote.Name = name
		remote.Parent = ReplicatedStorage
	end
	return remote
end

local GetBanListRemote = getOrCreateRemote("GetBanList", "RemoteFunction")
local UnbanPlayerRemote = getOrCreateRemote("UnbanPlayer", "RemoteFunction")
local BanPlayerRemote = getOrCreateRemote("BanPlayer", "RemoteFunction")
local GetServerPlayersRemote = getOrCreateRemote("GetServerPlayers", "RemoteFunction")

print("[AdminServer] Remotes created")

--------------------------------------------------
-- BAN INDEX SYSTEM (Synced with Anti-Exploit)
--------------------------------------------------

local BAN_INDEX_KEY = "BanIndex"
local banIndexCache = nil
local lastCacheTime = 0
local CACHE_DURATION = 5

-- Get the ban index
local function getBanIndex()
	local currentTime = tick()
	
	-- Return cached if recent
	if banIndexCache and (currentTime - lastCacheTime) < CACHE_DURATION then
		return banIndexCache
	end
	
	local success, index = pcall(function()
		return EXPLOIT_DATA_STORE:GetAsync(BAN_INDEX_KEY) or {}
	end)
	
	if success then
		banIndexCache = index
		lastCacheTime = currentTime
		return index
	end
	
	return {}
end

-- Save the ban index
local function saveBanIndex(index)
	local success, result = pcall(function()
		return EXPLOIT_DATA_STORE:SetAsync(BAN_INDEX_KEY, index)
	end)
	
	if success then
		banIndexCache = index
		lastCacheTime = tick()
	else
		warn("[AdminServer] Failed to save ban index:", result)
	end
	
	return success
end

-- Get player data (same format as Anti-Exploit)
local function getPlayerData(userId)
	local success, data = pcall(function()
		return EXPLOIT_DATA_STORE:GetAsync("Player_" .. userId)
	end)
	
	if success and data then
		return data
	end
	
	return nil
end

-- Save player data
local function savePlayerData(userId, data)
	local success, result = pcall(function()
		return EXPLOIT_DATA_STORE:SetAsync("Player_" .. userId, data)
	end)
	
	return success
end

--------------------------------------------------
-- GET ALL BANS (Combines index + verification)
--------------------------------------------------
local function getAllBans()
	local index = getBanIndex()
	local verifiedBans = {}
	
	print("[AdminServer] Ban index has", #index, "entries")
	
	for _, entry in ipairs(index) do
		-- Verify player is still banned
		local playerData = getPlayerData(entry.userId)
		
		if playerData and playerData.IsBanned then
			table.insert(verifiedBans, {
				userId = entry.userId,
				playerName = entry.playerName or "Unknown",
				reason = entry.reason or "Exploitation",
				timestamp = entry.timestamp or playerData.LastViolation or 0
			})
		end
	end
	
	print("[AdminServer] Verified", #verifiedBans, "active bans")
	return verifiedBans
end

--------------------------------------------------
-- UNBAN FUNCTION
--------------------------------------------------
local function unbanPlayer(userId)
	-- Get current player data
	local playerData = getPlayerData(userId)
	
	if not playerData then
		warn("[AdminServer] No data found for userId:", userId)
		-- Still try to remove from index
	else
		-- Unban the player
		playerData.IsBanned = false
		playerData.KickCount = 0
		
		local saveSuccess = savePlayerData(userId, playerData)
		
		if not saveSuccess then
			warn("[AdminServer] Failed to save unban for userId:", userId)
			return false
		end
	end
	
	-- Remove from ban index
	local index = getBanIndex()
	for i = #index, 1, -1 do
		if index[i].userId == userId then
			table.remove(index, i)
			break
		end
	end
	saveBanIndex(index)
	
	print("[AdminServer] Successfully unbanned userId:", userId)
	return true
end

--------------------------------------------------
-- SCAN FOR EXISTING BANS (Migration/Sync)
--------------------------------------------------
local function scanForExistingBans()
	print("[AdminServer] Scanning DataStore for existing bans...")
	
	local index = getBanIndex()
	local existingIds = {}
	
	-- Track which userIds are already in index
	for _, entry in ipairs(index) do
		existingIds[entry.userId] = true
	end
	
	local newBansFound = 0
	
	-- Use ListKeysAsync to find all player entries
	local success, result = pcall(function()
		local pages = EXPLOIT_DATA_STORE:ListKeysAsync("Player_", 100)
		
		while true do
			local items = pages:GetCurrentPage()
			
			for _, keyInfo in ipairs(items) do
				local keyName = keyInfo.KeyName
				local userId = tonumber(string.match(keyName, "Player_(%d+)"))
				
				if userId and not existingIds[userId] then
					-- Check if this player is banned
					local playerData = getPlayerData(userId)
					
					if playerData and playerData.IsBanned then
						-- Found a ban not in index
						local playerName = "Unknown"
						
						pcall(function()
							playerName = Players:GetNameFromUserIdAsync(userId)
						end)
						
						-- Get reason from violations
						local reason = "Exploitation"
						if playerData.Violations then
							for violationType, count in pairs(playerData.Violations) do
								if count > 0 then
									reason = violationType
									break
								end
							end
						end
						
						table.insert(index, {
							userId = userId,
							playerName = playerName,
							reason = reason,
							timestamp = playerData.LastViolation or os.time()
						})
						
						existingIds[userId] = true
						newBansFound = newBansFound + 1
						print("[AdminServer] Found existing ban:", playerName, "(", userId, ")")
					end
				end
			end
			
			if pages.IsFinished then
				break
			end
			
			pages:AdvanceToNextPageAsync()
		end
	end)
	
	if not success then
		warn("[AdminServer] ListKeysAsync error:", result)
		print("[AdminServer] This is normal if no bans exist yet")
	end
	
	-- Save updated index
	if newBansFound > 0 then
		saveBanIndex(index)
		print("[AdminServer] Added", newBansFound, "existing bans to index")
	end
	
	print("[AdminServer] Ban index now contains", #index, "total bans")
end

-- Run scan on server start
task.spawn(function()
	task.wait(3) -- Wait for other systems to initialize
	scanForExistingBans()
end)

--------------------------------------------------
-- REMOTE HANDLERS
--------------------------------------------------

GetBanListRemote.OnServerInvoke = function(player)
	if not isAdmin(player) then
		warn("[AdminServer] Non-admin tried to access ban list:", player.Name)
		return {}
	end
	
	print("[AdminServer] Admin", player.Name, "requested ban list")
	
	local bans = getAllBans()
	
	print("[AdminServer] Returning", #bans, "bans to", player.Name)
	return bans
end

UnbanPlayerRemote.OnServerInvoke = function(player, userId)
	if not isAdmin(player) then
		warn("[AdminServer] Non-admin tried to unban:", player.Name)
		return false
	end
	
	if type(userId) ~= "number" then
		userId = tonumber(userId)
	end
	
	if not userId then
		warn("[AdminServer] Invalid userId")
		return false
	end
	
	print("[AdminServer] Admin", player.Name, "unbanning userId:", userId)
	return unbanPlayer(userId)
end

--------------------------------------------------
-- GLOBAL FUNCTION FOR ANTI-EXPLOIT TO CALL
--------------------------------------------------
_G.AddBanToIndex = function(userId, playerName, reason)
	local index = getBanIndex()
	
	-- Check if already exists
	for _, entry in ipairs(index) do
		if entry.userId == userId then
			entry.playerName = playerName
			entry.reason = reason
			entry.timestamp = os.time()
			saveBanIndex(index)
			return
		end
	end
	
	-- Add new
	table.insert(index, {
		userId = userId,
		playerName = playerName,
		reason = reason,
		timestamp = os.time()
	})
	
	saveBanIndex(index)
	print("[AdminServer] Added ban to index:", playerName, "(", userId, ")")
end

--------------------------------------------------
-- BAN PLAYER FUNCTION (For manual admin bans)
--------------------------------------------------
local function banPlayer(userId, reason)
	local playerData = getPlayerData(userId) or {
		Violations = {},
		KickCount = 0,
		IsBanned = false
	}
	
	-- Set ban
	playerData.IsBanned = true
	playerData.BanReason = reason or "Manual Admin Ban"
	playerData.LastViolation = os.time()
	playerData.KickCount = (playerData.KickCount or 0) + 1
	
	-- Add violation
	playerData.Violations = playerData.Violations or {}
	playerData.Violations["Manual Admin Ban"] = (playerData.Violations["Manual Admin Ban"] or 0) + 1
	
	-- Save to datastore
	local saveSuccess = savePlayerData(userId, playerData)
	
	if not saveSuccess then
		warn("[AdminServer] Failed to save ban for userId:", userId)
		return false
	end
	
	-- Add to ban index
	local playerName = "Unknown"
	pcall(function()
		playerName = Players:GetNameFromUserIdAsync(userId)
	end)
	
	if _G.AddBanToIndex then
		_G.AddBanToIndex(userId, playerName, reason or "Manual Admin Ban")
	end
	
	-- Kick player if they're in this server
	local targetPlayer = Players:GetPlayerByUserId(userId)
	if targetPlayer then
		targetPlayer:Kick("You have been banned. Reason: " .. (reason or "Manual Admin Ban"))
	end
	
	print("[AdminServer] Successfully banned userId:", userId, "Reason:", reason)
	return true
end

--------------------------------------------------
-- GET SERVER PLAYERS REMOTE HANDLER
--------------------------------------------------
GetServerPlayersRemote.OnServerInvoke = function(player)
	if not isAdmin(player) then
		warn("[AdminServer] Non-admin tried to get server players:", player.Name)
		return {}
	end
	
	local playerList = {}
	
	for _, p in ipairs(Players:GetPlayers()) do
		-- Don't show admins in the list
		if not isAdmin(p) then
			table.insert(playerList, {
				userId = p.UserId,
				playerName = p.Name,
				displayName = p.DisplayName
			})
		end
	end
	
	print("[AdminServer] Returning", #playerList, "server players to", player.Name)
	return playerList
end

--------------------------------------------------
-- BAN PLAYER REMOTE HANDLER
--------------------------------------------------
BanPlayerRemote.OnServerInvoke = function(player, userId, reason)
	if not isAdmin(player) then
		warn("[AdminServer] Non-admin tried to ban:", player.Name)
		return false
	end
	
	if type(userId) ~= "number" then
		userId = tonumber(userId)
	end
	
	if not userId then
		warn("[AdminServer] Invalid userId")
		return false
	end
	
	-- Don't allow banning admins
	for _, adminId in ipairs(ADMINS) do
		if userId == adminId then
			warn("[AdminServer] Cannot ban admin:", userId)
			return false
		end
	end
	
	print("[AdminServer] Admin", player.Name, "banning userId:", userId, "Reason:", reason)
	return banPlayer(userId, reason or "Manual Admin Ban")
end

print("✅ Admin Ban GUI Server loaded (synced with Anti-Exploit)")
