-- AdminBanGUI
-- Place this in StarterGui or StarterPlayerScripts

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

--------------------------------------------------
-- ADMIN LIST (Must match server-side)
--------------------------------------------------
local ADMINS = {
	4867664498,
	1209997812,
	457386510
}

-- Check if local player is admin
local function isAdmin()
	for _, adminId in ipairs(ADMINS) do
		if player.UserId == adminId then
			return true
		end
	end
	return false
end

-- Exit if not admin
if not isAdmin() then
	script:Destroy()
	return
end

--------------------------------------------------
-- WAIT FOR REMOTES (with better error handling)
--------------------------------------------------
local GetBanListRemote = nil
local UnbanPlayerRemote = nil

-- Wait for remotes with timeout
local function waitForRemote(name, timeout)
	local startTime = tick()
	while tick() - startTime < timeout do
		local remote = ReplicatedStorage:FindFirstChild(name)
		if remote then
			return remote
		end
		task.wait(0.5)
	end
	return nil
end

-- Get remotes
print("[AdminBanGUI] Waiting for server remotes...")
GetBanListRemote = waitForRemote("GetBanList", 30)
UnbanPlayerRemote = waitForRemote("UnbanPlayer", 30)

if not GetBanListRemote then
	warn("[AdminBanGUI] Failed to find GetBanList remote after 30 seconds")
end
if not UnbanPlayerRemote then
	warn("[AdminBanGUI] Failed to find UnbanPlayer remote after 30 seconds")
end

-- New remotes for server player management
local BanPlayerRemote = waitForRemote("BanPlayer", 10)
local GetServerPlayersRemote = waitForRemote("GetServerPlayers", 10)

print("[AdminBanGUI] Remotes found: BanList=", GetBanListRemote ~= nil, 
	"Unban=", UnbanPlayerRemote ~= nil, 
	"Ban=", BanPlayerRemote ~= nil, 
	"ServerPlayers=", GetServerPlayersRemote ~= nil)

--------------------------------------------------
-- CREATE GUI
--------------------------------------------------
local screenGui = Instance.new("ScreenGui")
screenGui.Name = "AdminBanGUI"
screenGui.ResetOnSpawn = false
screenGui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
screenGui.Parent = playerGui

-- Main Frame (Hidden by default)
local mainFrame = Instance.new("Frame")
mainFrame.Name = "MainFrame"
mainFrame.Size = UDim2.new(0, 600, 0, 500)
mainFrame.Position = UDim2.new(0.5, 0, 0.5, 0)
mainFrame.AnchorPoint = Vector2.new(0.5, 0.5)
mainFrame.BackgroundColor3 = Color3.fromRGB(30, 30, 40)
mainFrame.BorderSizePixel = 0
mainFrame.Visible = false
mainFrame.Parent = screenGui

-- Add corner rounding
local mainCorner = Instance.new("UICorner")
mainCorner.CornerRadius = UDim.new(0, 12)
mainCorner.Parent = mainFrame

-- Add shadow effect
local shadow = Instance.new("ImageLabel")
shadow.Name = "Shadow"
shadow.Size = UDim2.new(1, 30, 1, 30)
shadow.Position = UDim2.new(0.5, 0, 0.5, 0)
shadow.AnchorPoint = Vector2.new(0.5, 0.5)
shadow.BackgroundTransparency = 1
shadow.Image = "rbxasset://textures/ui/GuiImagePlaceholder.png"
shadow.ImageColor3 = Color3.fromRGB(0, 0, 0)
shadow.ImageTransparency = 0.5
shadow.ScaleType = Enum.ScaleType.Slice
shadow.SliceCenter = Rect.new(10, 10, 10, 10)
shadow.ZIndex = 0
shadow.Parent = mainFrame

-- Header
local header = Instance.new("Frame")
header.Name = "Header"
header.Size = UDim2.new(1, 0, 0, 50)
header.BackgroundColor3 = Color3.fromRGB(255, 50, 50)
header.BorderSizePixel = 0
header.Parent = mainFrame

local headerCorner = Instance.new("UICorner")
headerCorner.CornerRadius = UDim.new(0, 12)
headerCorner.Parent = header

-- Fix corner on bottom
local headerFix = Instance.new("Frame")
headerFix.Size = UDim2.new(1, 0, 0, 12)
headerFix.Position = UDim2.new(0, 0, 1, -12)
headerFix.BackgroundColor3 = Color3.fromRGB(255, 50, 50)
headerFix.BorderSizePixel = 0
headerFix.Parent = header

-- Title
local title = Instance.new("TextLabel")
title.Name = "Title"
title.Size = UDim2.new(1, -100, 1, 0)
title.BackgroundTransparency = 1
title.Font = Enum.Font.GothamBold
title.Text = "🔨 BAN MANAGER"
title.TextColor3 = Color3.fromRGB(255, 255, 255)
title.TextSize = 20
title.TextXAlignment = Enum.TextXAlignment.Center
title.Parent = header

-- Close Button
local closeButton = Instance.new("TextButton")
closeButton.Name = "CloseButton"
closeButton.Size = UDim2.new(0, 40, 0, 40)
closeButton.Position = UDim2.new(1, -45, 0.5, 0)
closeButton.AnchorPoint = Vector2.new(0, 0.5)
closeButton.BackgroundColor3 = Color3.fromRGB(200, 40, 40)
closeButton.Font = Enum.Font.GothamBold
closeButton.Text = "✕"
closeButton.TextColor3 = Color3.fromRGB(255, 255, 255)
closeButton.TextSize = 24
closeButton.BorderSizePixel = 0
closeButton.Parent = header

local closeCorner = Instance.new("UICorner")
closeCorner.CornerRadius = UDim.new(0, 8)
closeCorner.Parent = closeButton

-- Search Bar Frame
local searchFrame = Instance.new("Frame")
searchFrame.Name = "SearchFrame"
searchFrame.Size = UDim2.new(1, -40, 0, 40)
searchFrame.Position = UDim2.new(0, 20, 0, 65)
searchFrame.BackgroundColor3 = Color3.fromRGB(40, 40, 50)
searchFrame.BorderSizePixel = 0
searchFrame.Parent = mainFrame

local searchCorner = Instance.new("UICorner")
searchCorner.CornerRadius = UDim.new(0, 8)
searchCorner.Parent = searchFrame

-- Search Icon
local searchIcon = Instance.new("TextLabel")
searchIcon.Name = "SearchIcon"
searchIcon.Size = UDim2.new(0, 40, 1, 0)
searchIcon.BackgroundTransparency = 1
searchIcon.Font = Enum.Font.GothamBold
searchIcon.Text = "🔍"
searchIcon.TextColor3 = Color3.fromRGB(150, 150, 150)
searchIcon.TextSize = 18
searchIcon.Parent = searchFrame

-- Search TextBox
local searchBox = Instance.new("TextBox")
searchBox.Name = "SearchBox"
searchBox.Size = UDim2.new(1, -90, 1, 0)
searchBox.Position = UDim2.new(0, 45, 0, 0)
searchBox.BackgroundTransparency = 1
searchBox.Font = Enum.Font.Gotham
searchBox.PlaceholderText = "Search by username or UserId..."
searchBox.PlaceholderColor3 = Color3.fromRGB(100, 100, 100)
searchBox.Text = ""
searchBox.TextColor3 = Color3.fromRGB(255, 255, 255)
searchBox.TextSize = 14
searchBox.TextXAlignment = Enum.TextXAlignment.Left
searchBox.ClearTextOnFocus = false
searchBox.Parent = searchFrame

-- Clear Search Button
local clearSearchButton = Instance.new("TextButton")
clearSearchButton.Name = "ClearButton"
clearSearchButton.Size = UDim2.new(0, 35, 0, 30)
clearSearchButton.Position = UDim2.new(1, -40, 0.5, 0)
clearSearchButton.AnchorPoint = Vector2.new(0, 0.5)
clearSearchButton.BackgroundColor3 = Color3.fromRGB(60, 60, 70)
clearSearchButton.Font = Enum.Font.GothamBold
clearSearchButton.Text = "✕"
clearSearchButton.TextColor3 = Color3.fromRGB(200, 200, 200)
clearSearchButton.TextSize = 16
clearSearchButton.BorderSizePixel = 0
clearSearchButton.Visible = false
clearSearchButton.Parent = searchFrame

local clearCorner = Instance.new("UICorner")
clearCorner.CornerRadius = UDim.new(0, 6)
clearCorner.Parent = clearSearchButton

-- Status Label (for showing loading/errors)
local statusLabel = Instance.new("TextLabel")
statusLabel.Name = "StatusLabel"
statusLabel.Size = UDim2.new(1, -40, 0, 30)
statusLabel.Position = UDim2.new(0, 20, 0, 115)
statusLabel.BackgroundTransparency = 1
statusLabel.Font = Enum.Font.Gotham
statusLabel.Text = ""
statusLabel.TextColor3 = Color3.fromRGB(150, 150, 150)
statusLabel.TextSize = 12
statusLabel.Parent = mainFrame

-- Scroll Frame for Ban List
local scrollFrame = Instance.new("ScrollingFrame")
scrollFrame.Name = "BanList"
scrollFrame.Size = UDim2.new(1, -40, 1, -200)
scrollFrame.Position = UDim2.new(0, 20, 0, 155)
scrollFrame.BackgroundColor3 = Color3.fromRGB(25, 25, 35)
scrollFrame.BorderSizePixel = 0
scrollFrame.ScrollBarThickness = 8
scrollFrame.ScrollBarImageColor3 = Color3.fromRGB(255, 50, 50)
scrollFrame.CanvasSize = UDim2.new(0, 0, 0, 0)
scrollFrame.AutomaticCanvasSize = Enum.AutomaticSize.Y
scrollFrame.Parent = mainFrame

local scrollCorner = Instance.new("UICorner")
scrollCorner.CornerRadius = UDim.new(0, 8)
scrollCorner.Parent = scrollFrame

-- List Layout
local listLayout = Instance.new("UIListLayout")
listLayout.SortOrder = Enum.SortOrder.LayoutOrder
listLayout.Padding = UDim.new(0, 8)
listLayout.Parent = scrollFrame

local listPadding = Instance.new("UIPadding")
listPadding.PaddingTop = UDim.new(0, 8)
listPadding.PaddingBottom = UDim.new(0, 8)
listPadding.PaddingLeft = UDim.new(0, 8)
listPadding.PaddingRight = UDim.new(0, 8)
listPadding.Parent = scrollFrame

-- Refresh Button
local refreshButton = Instance.new("TextButton")
refreshButton.Name = "RefreshButton"
refreshButton.Size = UDim2.new(0, 120, 0, 35)
refreshButton.Position = UDim2.new(0.5, -60, 1, -45)
refreshButton.BackgroundColor3 = Color3.fromRGB(50, 150, 50)
refreshButton.Font = Enum.Font.GothamBold
refreshButton.Text = "🔄 REFRESH"
refreshButton.TextColor3 = Color3.fromRGB(255, 255, 255)
refreshButton.TextSize = 14
refreshButton.BorderSizePixel = 0
refreshButton.Parent = mainFrame

local refreshCorner = Instance.new("UICorner")
refreshCorner.CornerRadius = UDim.new(0, 8)
refreshCorner.Parent = refreshButton

-- Toggle Button (Always visible)
local toggleButton = Instance.new("TextButton")
toggleButton.Name = "ToggleButton"
toggleButton.Size = UDim2.new(0, 150, 0, 40)
toggleButton.Position = UDim2.new(0, 10, 0, 10)
toggleButton.BackgroundColor3 = Color3.fromRGB(255, 50, 50)
toggleButton.Font = Enum.Font.GothamBold
toggleButton.Text = "🔨 BAN PANEL"
toggleButton.TextColor3 = Color3.fromRGB(255, 255, 255)
toggleButton.TextSize = 14
toggleButton.BorderSizePixel = 0
toggleButton.Parent = screenGui

local toggleCorner = Instance.new("UICorner")
toggleCorner.CornerRadius = UDim.new(0, 8)
toggleCorner.Parent = toggleButton

-- Tab Buttons
local tabFrame = Instance.new("Frame")
tabFrame.Name = "TabFrame"
tabFrame.Size = UDim2.new(1, -40, 0, 35)
tabFrame.Position = UDim2.new(0, 20, 0, 110)
tabFrame.BackgroundTransparency = 1
tabFrame.Parent = mainFrame

local banListTab = Instance.new("TextButton")
banListTab.Name = "BanListTab"
banListTab.Size = UDim2.new(0.5, -5, 1, 0)
banListTab.Position = UDim2.new(0, 0, 0, 0)
banListTab.BackgroundColor3 = Color3.fromRGB(255, 50, 50)
banListTab.Font = Enum.Font.GothamBold
banListTab.Text = "🔨 BANNED PLAYERS"
banListTab.TextColor3 = Color3.fromRGB(255, 255, 255)
banListTab.TextSize = 12
banListTab.BorderSizePixel = 0
banListTab.Parent = tabFrame

local banListTabCorner = Instance.new("UICorner")
banListTabCorner.CornerRadius = UDim.new(0, 6)
banListTabCorner.Parent = banListTab

local serverPlayersTab = Instance.new("TextButton")
serverPlayersTab.Name = "ServerPlayersTab"
serverPlayersTab.Size = UDim2.new(0.5, -5, 1, 0)
serverPlayersTab.Position = UDim2.new(0.5, 5, 0, 0)
serverPlayersTab.BackgroundColor3 = Color3.fromRGB(60, 60, 70)
serverPlayersTab.Font = Enum.Font.GothamBold
serverPlayersTab.Text = "👥 SERVER PLAYERS"
serverPlayersTab.TextColor3 = Color3.fromRGB(200, 200, 200)
serverPlayersTab.TextSize = 12
serverPlayersTab.BorderSizePixel = 0
serverPlayersTab.Parent = tabFrame

local serverPlayersTabCorner = Instance.new("UICorner")
serverPlayersTabCorner.CornerRadius = UDim.new(0, 6)
serverPlayersTabCorner.Parent = serverPlayersTab

-- Server Players Scroll Frame (hidden by default)
local serverScrollFrame = Instance.new("ScrollingFrame")
serverScrollFrame.Name = "ServerPlayerList"
serverScrollFrame.Size = UDim2.new(1, -40, 1, -200)
serverScrollFrame.Position = UDim2.new(0, 20, 0, 155)
serverScrollFrame.BackgroundColor3 = Color3.fromRGB(25, 25, 35)
serverScrollFrame.BorderSizePixel = 0
serverScrollFrame.ScrollBarThickness = 8
serverScrollFrame.ScrollBarImageColor3 = Color3.fromRGB(50, 150, 255)
serverScrollFrame.CanvasSize = UDim2.new(0, 0, 0, 0)
serverScrollFrame.AutomaticCanvasSize = Enum.AutomaticSize.Y
serverScrollFrame.Visible = false
serverScrollFrame.Parent = mainFrame

local serverScrollCorner = Instance.new("UICorner")
serverScrollCorner.CornerRadius = UDim.new(0, 8)
serverScrollCorner.Parent = serverScrollFrame

local serverListLayout = Instance.new("UIListLayout")
serverListLayout.SortOrder = Enum.SortOrder.Name
serverListLayout.Padding = UDim.new(0, 8)
serverListLayout.Parent = serverScrollFrame

local serverListPadding = Instance.new("UIPadding")
serverListPadding.PaddingTop = UDim.new(0, 8)
serverListPadding.PaddingBottom = UDim.new(0, 8)
serverListPadding.PaddingLeft = UDim.new(0, 8)
serverListPadding.PaddingRight = UDim.new(0, 8)
serverListPadding.Parent = serverScrollFrame

-- Current tab tracking
local currentTab = "banlist"

local function switchTab(tab)
	currentTab = tab
	
	if tab == "banlist" then
		banListTab.BackgroundColor3 = Color3.fromRGB(255, 50, 50)
		banListTab.TextColor3 = Color3.fromRGB(255, 255, 255)
		serverPlayersTab.BackgroundColor3 = Color3.fromRGB(60, 60, 70)
		serverPlayersTab.TextColor3 = Color3.fromRGB(200, 200, 200)
		scrollFrame.Visible = true
		serverScrollFrame.Visible = false
		refreshButton.Text = "🔄 REFRESH"
	else
		serverPlayersTab.BackgroundColor3 = Color3.fromRGB(50, 150, 255)
		serverPlayersTab.TextColor3 = Color3.fromRGB(255, 255, 255)
		banListTab.BackgroundColor3 = Color3.fromRGB(60, 60, 70)
		banListTab.TextColor3 = Color3.fromRGB(200, 200, 200)
		scrollFrame.Visible = false
		serverScrollFrame.Visible = true
		refreshButton.Text = "🔄 REFRESH PLAYERS"
		loadServerPlayers()
	end
end

banListTab.MouseButton1Click:Connect(function()
	switchTab("banlist")
end)

serverPlayersTab.MouseButton1Click:Connect(function()
	switchTab("serverplayers")
end)

--------------------------------------------------
-- SERVER PLAYER ENTRY TEMPLATE
--------------------------------------------------
local function createServerPlayerEntry(userId, username, displayName)
	local entry = Instance.new("Frame")
	entry.Name = "PlayerEntry_"..username
	entry.Size = UDim2.new(1, -16, 0, 60)
	entry.BackgroundColor3 = Color3.fromRGB(35, 35, 45)
	entry.BorderSizePixel = 0

	local entryCorner = Instance.new("UICorner")
	entryCorner.CornerRadius = UDim.new(0, 8)
	entryCorner.Parent = entry

	-- Player Icon
	local icon = Instance.new("ImageLabel")
	icon.Name = "Icon"
	icon.Size = UDim2.new(0, 45, 0, 45)
	icon.Position = UDim2.new(0, 8, 0.5, 0)
	icon.AnchorPoint = Vector2.new(0, 0.5)
	icon.BackgroundColor3 = Color3.fromRGB(50, 50, 60)
	icon.BorderSizePixel = 0
	icon.Image = "https://www.roblox.com/headshot-thumbnail/image?userId="..tostring(userId).."&width=150&height=150&format=png"
	icon.Parent = entry

	local iconCorner = Instance.new("UICorner")
	iconCorner.CornerRadius = UDim.new(0, 8)
	iconCorner.Parent = icon

	-- Username
	local nameLabel = Instance.new("TextLabel")
	nameLabel.Name = "Username"
	nameLabel.Size = UDim2.new(1, -170, 0, 20)
	nameLabel.Position = UDim2.new(0, 60, 0, 10)
	nameLabel.BackgroundTransparency = 1
	nameLabel.Font = Enum.Font.GothamBold
	nameLabel.Text = displayName or username
	nameLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
	nameLabel.TextSize = 14
	nameLabel.TextXAlignment = Enum.TextXAlignment.Left
	nameLabel.Parent = entry

	-- UserId label
	local userIdLabel = Instance.new("TextLabel")
	userIdLabel.Name = "UserId"
	userIdLabel.Size = UDim2.new(1, -170, 0, 16)
	userIdLabel.Position = UDim2.new(0, 60, 0, 32)
	userIdLabel.BackgroundTransparency = 1
	userIdLabel.Font = Enum.Font.Gotham
	userIdLabel.Text = "@" .. username .. " (ID: " .. tostring(userId) .. ")"
	userIdLabel.TextColor3 = Color3.fromRGB(150, 150, 150)
	userIdLabel.TextSize = 11
	userIdLabel.TextXAlignment = Enum.TextXAlignment.Left
	userIdLabel.Parent = entry

	-- Ban Button
	local banButton = Instance.new("TextButton")
	banButton.Name = "BanButton"
	banButton.Size = UDim2.new(0, 80, 0, 32)
	banButton.Position = UDim2.new(1, -90, 0.5, 0)
	banButton.AnchorPoint = Vector2.new(0, 0.5)
	banButton.BackgroundColor3 = Color3.fromRGB(200, 50, 50)
	banButton.Font = Enum.Font.GothamBold
	banButton.Text = "🚫 BAN"
	banButton.TextColor3 = Color3.fromRGB(255, 255, 255)
	banButton.TextSize = 12
	banButton.BorderSizePixel = 0
	banButton.Parent = entry

	local banCorner = Instance.new("UICorner")
	banCorner.CornerRadius = UDim.new(0, 6)
	banCorner.Parent = banButton

	-- Ban functionality
	banButton.MouseButton1Click:Connect(function()
		if not BanPlayerRemote then
			banButton.Text = "NO REMOTE"
			return
		end

		banButton.Text = "..."
		banButton.BackgroundColor3 = Color3.fromRGB(100, 100, 100)

		local success, result = pcall(function()
			return BanPlayerRemote:InvokeServer(userId, "Manual Admin Ban")
		end)

		if success and result then
			-- Animate removal
			local tween = TweenService:Create(entry, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				BackgroundTransparency = 1
			})
			tween:Play()

			for _, child in ipairs(entry:GetDescendants()) do
				if child:IsA("GuiObject") then
					pcall(function()
						TweenService:Create(child, TweenInfo.new(0.3), {
							ImageTransparency = 1,
							TextTransparency = 1,
							BackgroundTransparency = 1
						}):Play()
					end)
				end
			end

			task.wait(0.3)
			entry:Destroy()
			
			statusLabel.Text = "✅ Banned " .. username
			statusLabel.TextColor3 = Color3.fromRGB(100, 255, 100)
		else
			banButton.Text = "FAILED"
			banButton.BackgroundColor3 = Color3.fromRGB(200, 50, 50)
			task.wait(2)
			banButton.Text = "🚫 BAN"
		end
	end)

	return entry
end

--------------------------------------------------
-- LOAD SERVER PLAYERS
--------------------------------------------------
function loadServerPlayers()
	statusLabel.Text = "⏳ Loading server players..."
	statusLabel.TextColor3 = Color3.fromRGB(255, 200, 100)

	-- Clear existing entries
	for _, child in ipairs(serverScrollFrame:GetChildren()) do
		if child:IsA("Frame") and child.Name:match("PlayerEntry_") then
			child:Destroy()
		end
	end

	if not GetServerPlayersRemote then
		statusLabel.Text = "❌ Server not ready"
		statusLabel.TextColor3 = Color3.fromRGB(255, 100, 100)
		return
	end

	local success, playerList = pcall(function()
		return GetServerPlayersRemote:InvokeServer()
	end)

	if not success or not playerList then
		statusLabel.Text = "❌ Failed to get players"
		statusLabel.TextColor3 = Color3.fromRGB(255, 100, 100)
		return
	end

	if #playerList == 0 then
		statusLabel.Text = "✅ No other players in server"
		statusLabel.TextColor3 = Color3.fromRGB(100, 255, 100)
		return
	end

	for _, playerData in ipairs(playerList) do
		local entry = createServerPlayerEntry(
			playerData.userId,
			playerData.playerName,
			playerData.displayName
		)
		entry.Parent = serverScrollFrame
	end

	statusLabel.Text = "✅ " .. #playerList .. " players in server"
	statusLabel.TextColor3 = Color3.fromRGB(100, 255, 100)
end

--------------------------------------------------
-- BAN ENTRY TEMPLATE
--------------------------------------------------
local function createBanEntry(oderId, username, reason, timestamp, layoutOrder)
	local oderId = tonumber(oderId) or 0
	
	local entry = Instance.new("Frame")
	entry.Name = "BanEntry_"..tostring(oderId)
	entry.Size = UDim2.new(1, -16, 0, 80)
	entry.BackgroundColor3 = Color3.fromRGB(35, 35, 45)
	entry.BorderSizePixel = 0
	entry.LayoutOrder = layoutOrder

	local entryCorner = Instance.new("UICorner")
	entryCorner.CornerRadius = UDim.new(0, 8)
	entryCorner.Parent = entry

	-- Player Icon
	local icon = Instance.new("ImageLabel")
	icon.Name = "Icon"
	icon.Size = UDim2.new(0, 60, 0, 60)
	icon.Position = UDim2.new(0, 10, 0.5, 0)
	icon.AnchorPoint = Vector2.new(0, 0.5)
	icon.BackgroundColor3 = Color3.fromRGB(50, 50, 60)
	icon.BorderSizePixel = 0
	icon.Image = "https://www.roblox.com/headshot-thumbnail/image?userId="..tostring(oderId).."&width=150&height=150&format=png"
	icon.Parent = entry

	local iconCorner = Instance.new("UICorner")
	iconCorner.CornerRadius = UDim.new(0, 8)
	iconCorner.Parent = icon

	-- Info Container
	local infoContainer = Instance.new("Frame")
	infoContainer.Name = "Info"
	infoContainer.Size = UDim2.new(1, -190, 1, -16)
	infoContainer.Position = UDim2.new(0, 80, 0, 8)
	infoContainer.BackgroundTransparency = 1
	infoContainer.Parent = entry

	-- Username
	local nameLabel = Instance.new("TextLabel")
	nameLabel.Name = "Username"
	nameLabel.Size = UDim2.new(1, 0, 0, 20)
	nameLabel.BackgroundTransparency = 1
	nameLabel.Font = Enum.Font.GothamBold
	nameLabel.Text = username or "Unknown"
	nameLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
	nameLabel.TextSize = 16
	nameLabel.TextXAlignment = Enum.TextXAlignment.Left
	nameLabel.TextTruncate = Enum.TextTruncate.AtEnd
	nameLabel.Parent = infoContainer

	-- UserId
	local userIdLabel = Instance.new("TextLabel")
	userIdLabel.Name = "UserId"
	userIdLabel.Size = UDim2.new(1, 0, 0, 16)
	userIdLabel.Position = UDim2.new(0, 0, 0, 20)
	userIdLabel.BackgroundTransparency = 1
	userIdLabel.Font = Enum.Font.Gotham
	userIdLabel.Text = "ID: "..tostring(oderId)
	userIdLabel.TextColor3 = Color3.fromRGB(150, 150, 150)
	userIdLabel.TextSize = 12
	userIdLabel.TextXAlignment = Enum.TextXAlignment.Left
	userIdLabel.Parent = infoContainer

	-- Reason
	local reasonLabel = Instance.new("TextLabel")
	reasonLabel.Name = "Reason"
	reasonLabel.Size = UDim2.new(1, 0, 0, 30)
	reasonLabel.Position = UDim2.new(0, 0, 1, -30)
	reasonLabel.BackgroundTransparency = 1
	reasonLabel.Font = Enum.Font.Gotham
	reasonLabel.Text = "Reason: "..(reason or "Unknown")
	reasonLabel.TextColor3 = Color3.fromRGB(255, 100, 100)
	reasonLabel.TextSize = 11
	reasonLabel.TextXAlignment = Enum.TextXAlignment.Left
	reasonLabel.TextYAlignment = Enum.TextYAlignment.Top
	reasonLabel.TextWrapped = true
	reasonLabel.Parent = infoContainer

	-- Unban Button
	local unbanButton = Instance.new("TextButton")
	unbanButton.Name = "UnbanButton"
	unbanButton.Size = UDim2.new(0, 90, 0, 30)
	unbanButton.Position = UDim2.new(1, -100, 0.5, 0)
	unbanButton.AnchorPoint = Vector2.new(0, 0.5)
	unbanButton.BackgroundColor3 = Color3.fromRGB(50, 150, 50)
	unbanButton.Font = Enum.Font.GothamBold
	unbanButton.Text = "UNBAN"
	unbanButton.TextColor3 = Color3.fromRGB(255, 255, 255)
	unbanButton.TextSize = 12
	unbanButton.BorderSizePixel = 0
	unbanButton.Parent = entry

	local unbanCorner = Instance.new("UICorner")
	unbanCorner.CornerRadius = UDim.new(0, 6)
	unbanCorner.Parent = unbanButton

	-- Unban functionality
	unbanButton.MouseButton1Click:Connect(function()
		if not UnbanPlayerRemote then
			unbanButton.Text = "NO REMOTE"
			return
		end

		unbanButton.Text = "..."
		unbanButton.BackgroundColor3 = Color3.fromRGB(100, 100, 100)

		local success, result = pcall(function()
			return UnbanPlayerRemote:InvokeServer(oderId)
		end)

		if success and result then
			-- Animate removal
			local tween = TweenService:Create(entry, TweenInfo.new(0.3, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
				BackgroundTransparency = 1
			})
			tween:Play()

			for _, child in ipairs(entry:GetDescendants()) do
				if child:IsA("GuiObject") then
					pcall(function()
						TweenService:Create(child, TweenInfo.new(0.3), {
							ImageTransparency = 1,
							TextTransparency = 1,
							BackgroundTransparency = 1
						}):Play()
					end)
				end
			end

			task.wait(0.3)
			entry:Destroy()
			
			-- Update title count
			local count = 0
			for _, child in ipairs(scrollFrame:GetChildren()) do
				if child:IsA("Frame") and child.Name:match("BanEntry_") then
					count = count + 1
				end
			end
			title.Text = "🔨 BAN MANAGER ("..count.." banned)"
		else
			unbanButton.Text = "FAILED"
			unbanButton.BackgroundColor3 = Color3.fromRGB(200, 50, 50)
			task.wait(2)
			unbanButton.Text = "UNBAN"
			unbanButton.BackgroundColor3 = Color3.fromRGB(50, 150, 50)
		end
	end)

	return entry
end

--------------------------------------------------
-- LOAD BAN LIST
--------------------------------------------------
local currentBanList = {}

local function loadBanList()
	statusLabel.Text = "⏳ Loading ban list..."
	statusLabel.TextColor3 = Color3.fromRGB(255, 200, 100)

	-- Clear existing entries
	for _, child in ipairs(scrollFrame:GetChildren()) do
		if child:IsA("Frame") and child.Name:match("BanEntry_") then
			child:Destroy()
		end
	end

	-- Check if remote exists
	if not GetBanListRemote then
		statusLabel.Text = "❌ Server not ready - try again in a moment"
		statusLabel.TextColor3 = Color3.fromRGB(255, 100, 100)
		title.Text = "🔨 BAN MANAGER (Error)"
		return
	end

	-- Get ban list from server with pcall
	local success, banList = pcall(function()
		return GetBanListRemote:InvokeServer()
	end)

	if not success then
		statusLabel.Text = "❌ Failed to connect to server"
		statusLabel.TextColor3 = Color3.fromRGB(255, 100, 100)
		title.Text = "🔨 BAN MANAGER (Error)"
		warn("[AdminBanGUI] Failed to get ban list:", banList)
		return
	end

	if not banList then
		statusLabel.Text = "❌ Server returned no data"
		statusLabel.TextColor3 = Color3.fromRGB(255, 100, 100)
		title.Text = "🔨 BAN MANAGER (Error)"
		return
	end

	if type(banList) ~= "table" then
		statusLabel.Text = "❌ Invalid data from server"
		statusLabel.TextColor3 = Color3.fromRGB(255, 100, 100)
		title.Text = "🔨 BAN MANAGER (Error)"
		return
	end

	currentBanList = banList

	-- Check if empty
	if #currentBanList == 0 then
		statusLabel.Text = "✅ No banned players"
		statusLabel.TextColor3 = Color3.fromRGB(100, 255, 100)
		title.Text = "🔨 BAN MANAGER (0 banned)"
		return
	end

	-- Sort by timestamp (newest first)
	table.sort(currentBanList, function(a, b)
		return (a.timestamp or 0) > (b.timestamp or 0)
	end)

	-- Create entries
	for i, banData in ipairs(currentBanList) do
		local entry = createBanEntry(
			banData.userId,
			banData.playerName or "Unknown",
			banData.reason or "No reason provided",
			banData.timestamp,
			i
		)
		entry.Parent = scrollFrame
	end

	-- Update count in title
	statusLabel.Text = "✅ Loaded " .. #currentBanList .. " banned players"
	statusLabel.TextColor3 = Color3.fromRGB(100, 255, 100)
	title.Text = "🔨 BAN MANAGER ("..#currentBanList.." banned)"
end

--------------------------------------------------
-- SEARCH FUNCTIONALITY
--------------------------------------------------
local function filterBanList(searchText)
	searchText = searchText:lower()

	for _, child in ipairs(scrollFrame:GetChildren()) do
		if child:IsA("Frame") and child.Name:match("BanEntry_") then
			if searchText == "" then
				child.Visible = true
			else
				local infoFrame = child:FindFirstChild("Info")
				if infoFrame then
					local username = infoFrame:FindFirstChild("Username")
					local userIdLabel = infoFrame:FindFirstChild("UserId")

					local usernameText = username and username.Text:lower() or ""
					local userIdText = userIdLabel and userIdLabel.Text:lower() or ""

					if usernameText:find(searchText) or userIdText:find(searchText) then
						child.Visible = true
					else
						child.Visible = false
					end
				end
			end
		end
	end
end

searchBox:GetPropertyChangedSignal("Text"):Connect(function()
	local text = searchBox.Text
	clearSearchButton.Visible = text ~= ""
	filterBanList(text)
end)

clearSearchButton.MouseButton1Click:Connect(function()
	searchBox.Text = ""
	clearSearchButton.Visible = false
end)

--------------------------------------------------
-- BUTTON FUNCTIONALITY
--------------------------------------------------
local isOpen = false

local function toggleGUI()
	isOpen = not isOpen

	if isOpen then
		mainFrame.Visible = true
		mainFrame.Position = UDim2.new(0.5, 0, -0.5, 0)
		mainFrame.Size = UDim2.new(0, 0, 0, 0)

		local tween = TweenService:Create(mainFrame, TweenInfo.new(0.3, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {
			Position = UDim2.new(0.5, 0, 0.5, 0),
			Size = UDim2.new(0, 600, 0, 500)
		})
		tween:Play()

		loadBanList()
	else
		local tween = TweenService:Create(mainFrame, TweenInfo.new(0.2, Enum.EasingStyle.Back, Enum.EasingDirection.In), {
			Position = UDim2.new(0.5, 0, -0.5, 0),
			Size = UDim2.new(0, 0, 0, 0)
		})
		tween:Play()
		tween.Completed:Connect(function()
			mainFrame.Visible = false
		end)
	end
end

toggleButton.MouseButton1Click:Connect(toggleGUI)
closeButton.MouseButton1Click:Connect(toggleGUI)

refreshButton.MouseButton1Click:Connect(function()
	refreshButton.Text = "⏳ LOADING..."
	refreshButton.BackgroundColor3 = Color3.fromRGB(100, 100, 100)
	
	if currentTab == "banlist" then
		loadBanList()
		task.wait(0.5)
		refreshButton.Text = "🔄 REFRESH"
	else
		loadServerPlayers()
		task.wait(0.5)
		refreshButton.Text = "🔄 REFRESH PLAYERS"
	end
	
	refreshButton.BackgroundColor3 = Color3.fromRGB(50, 150, 50)
end)

--------------------------------------------------
-- HOVER EFFECTS
--------------------------------------------------
local function addHoverEffect(button, normalColor, hoverColor)
	button.MouseEnter:Connect(function()
		TweenService:Create(button, TweenInfo.new(0.2), {BackgroundColor3 = hoverColor}):Play()
	end)

	button.MouseLeave:Connect(function()
		TweenService:Create(button, TweenInfo.new(0.2), {BackgroundColor3 = normalColor}):Play()
	end)
end

addHoverEffect(closeButton, Color3.fromRGB(200, 40, 40), Color3.fromRGB(255, 60, 60))
addHoverEffect(refreshButton, Color3.fromRGB(50, 150, 50), Color3.fromRGB(70, 200, 70))
addHoverEffect(toggleButton, Color3.fromRGB(255, 50, 50), Color3.fromRGB(255, 80, 80))

print("✅ Admin Ban Manager loaded for", player.Name)
