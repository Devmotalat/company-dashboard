// Shared page furniture: the sidebar, the language switch, the text of the
// interface in both languages, and a few small helpers the pages reuse.

var ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/></svg>',
  customers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.8 20c0-3.4 2.8-5.6 6.2-5.6s6.2 2.2 6.2 5.6"/><path d="M16.5 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c2 .6 3.3 2.3 3.3 4.4"/></svg>',
  sales: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M16.5 6.8c0-1.6-2-2.6-4.5-2.6s-4.5 1-4.5 3 2 2.6 4.5 3 4.5 1 4.5 3-2 3-4.5 3-4.5-1-4.5-2.6"/></svg>',
  products: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3z"/><path d="M3.5 7.5 12 12l8.5-4.5"/><path d="M12 12v9"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.2 12H5.2L4 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4v16h-4"/><path d="M11 8l-4 4 4 4"/><path d="M7 12h9"/></svg>',
  logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 20V10"/><path d="M12 20V5"/><path d="M19 20v-7"/></svg>',
  money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v16"/><path d="M15.5 8c0-1.4-1.6-2.2-3.5-2.2S8.5 6.6 8.5 8s1.6 2 3.5 2.4 3.5 1 3.5 2.6-1.6 2.4-3.5 2.4-3.5-.8-3.5-2"/></svg>',
  percent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 18 18 6"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5h2l2.2 9.5h9.3L19 8H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 11V4h7l9 9-7 7-9-9z"/><circle cx="8" cy="8" r="1.3"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4"/><path d="M16.5 14.8c2.2.5 3.6 2.1 3.6 4.2"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3 3.6 7.4v9.2L12 21l8.4-4.4V7.4L12 3z"/><path d="M3.6 7.4 12 12l8.4-4.6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20V9"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M21 20H3"/></svg>'
};

var CATEGORY_ICONS = {
  'Computers': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="1.6"/><path d="M8 20h8"/><path d="M12 16v4"/></svg>',
  'Mobile Devices': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
  'Displays': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="18" height="11" rx="1.6"/><path d="M9 20h6"/><path d="M12 16v4"/></svg>',
  'Accessories': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="7" y="3" width="10" height="14" rx="5"/><path d="M12 7v4"/></svg>',
  'Office Equipment': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/></svg>',
  'Networking': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 9a13 13 0 0 1 18 0"/><path d="M6.5 12.5a8.5 8.5 0 0 1 11 0"/><path d="M10 16a4 4 0 0 1 4 0"/><circle cx="12" cy="19" r="1"/></svg>',
  'Storage': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h4"/><circle cx="16.5" cy="12" r="1"/></svg>',
  'Power': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4"/><path d="M7 10v4"/></svg>'
};

// ------------------------------------------------------------------- text

var STRINGS = {
  en: {
    'brand.name': 'Company',
    'brand.sub': 'System',
    'nav.dashboard': 'Dashboard',
    'nav.customers': 'Customers',
    'nav.sales': 'Sales',
    'nav.products': 'Products',
    'nav.store': 'Store',
    'nav.reports': 'Reports',
    'sidebar.language': 'Language',
    'sidebar.logout': 'Logout',
    'common.egp': 'EGP',
    'common.vs': 'vs',
    'common.pp': 'pp',
    'common.customerId': 'Customer ID',
    'cat.mobile': 'Mobile Devices',
    'cat.computers': 'Computers',
    'cat.displays': 'Displays',
    'cat.office': 'Office Equipment',
    'cat.storage': 'Storage',
    'cat.accessories': 'Accessories',
    'cat.power': 'Power',
    'cat.networking': 'Networking',
    'rep.fRevenue': 'Revenue = SUM(qty × unit price)',
    'rep.fOrders': 'Total Orders = COUNT(sales)',
    'rep.fProfit': 'Gross Profit = Revenue − Cost',
    'rep.fMargin': 'Profit Margin = (Gross Profit ÷ Revenue) × 100',
    'rep.fAov': 'Average Order Value = Revenue ÷ Total Orders',
    'common.orders': 'orders',
    'common.products': 'products',
    'common.units': 'units',
    'common.egpShort': 'EGP',
    'common.view': 'View',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.search': 'Search',
    'common.all': 'All',
    'common.back': 'Back',
    'common.previous': 'Previous',
    'common.current': 'Current',
    'common.difference': 'Difference',
    'common.growth': 'Growth',
    'common.total': 'Total',
    'common.product': 'Product',
    'common.category': 'Category',
    'common.stock': 'Stock',
    'common.status': 'Status',
    'common.date': 'Date',
    'common.customer': 'Customer',
    'common.qty': 'Qty',
    'common.revenue': 'Revenue',
    'common.profit': 'Gross Profit',
    'common.none': 'Nothing to show yet.',
    'common.na': 'N/A',
    'common.price': 'Selling Price',
    'common.cost': 'Cost Price',
    'common.margin': 'Margin',
    'common.share': 'Share',
    'common.confirmDelete': 'Delete this row? This cannot be undone.',

    'login.title': 'Welcome Back',
    'login.sub': 'Please login to your account',
    'login.email': 'Email',
    'login.password': 'Password',
    'login.forgot': 'Forgot password?',
    'login.button': 'Login',
    'login.error': 'Wrong email or password.',
    'login.demoTitle': 'Demo account',
    'login.demoText': 'Email admin@company.com and password admin123. These are demo credentials for the project review, not a real account.',

    'dashboard.eyebrow': 'Management',
    'dashboard.title': 'Dashboard',
    'dashboard.sub': 'A clear view of your company performance.',
    'dashboard.active': 'System Active',
    'snapshot.eyebrow': 'Company Snapshot',
    'snapshot.title': 'Executive Overview',
    'kpi.revenue': 'Total Revenue',
    'kpi.profit': 'Gross Profit',
    'kpi.orders': 'Total Orders',
    'kpi.aov': 'Average Order Value',
    'kpi.customers': 'Customer Insight',
    'kpi.inventory': 'Inventory Value',
    'kpi.vsPrevious': 'vs previous month',
    'kpi.profitMargin': 'Profit Margin',
    'kpi.activeCustomers': 'Active Customers',
    'kpi.activeShare': 'active',
    'kpi.healthyShare': 'healthy',
    'kpi.healthyUnits': 'healthy units',
    'kpi.customersCount': 'customers',
    'perf.eyebrow': 'Performance',
    'perf.title': 'Sales Performance',
    'perf.trend': 'Monthly Sales Trend',
    'perf.trendSub': 'Monthly sales activity',
    'perf.revenue': 'Revenue',
    'perf.profit': 'Gross Profit',
    'perf.transactions': 'Sales Transactions',
    'perf.byCategory': 'Revenue by Category',
    'perf.byCategorySub': 'Revenue distribution by product category',
    'perf.totalRevenue': 'Total Revenue',
    'perf.momentum': 'Sales Growth Momentum',
    'perf.momentumSub': 'Month-over-month revenue growth',
    'perf.latestGrowth': 'Latest growth',
    'perf.revenueMix': 'Revenue Mix',
    'perf.growthPct': 'Revenue Growth %',
    'perf.months': 'Months',
    'forecast.eyebrow': 'Forecasting',
    'forecast.title': 'Sales Forecast',
    'forecast.sub': 'Next three months estimated from the recorded months',
    'forecast.history': 'Actual revenue',
    'forecast.estimate': 'Forecast (estimate)',
    'forecast.method': 'Method',
    'forecast.methodValue': 'Simple exponential smoothing, alpha 0.4',
    'forecast.error': 'Average error on the recorded months',
    'forecast.nextMonth': 'Estimated next month',
    'forecast.assumptions': 'Assumptions',
    'forecast.a1': 'The estimate comes from the eight recorded months only. The project report asks for at least twelve months of history, so read these figures as a direction, not a promise.',
    'forecast.a2': 'August 2026 was far larger than the months before it, so the estimate sits between the recent average and that month.',
    'forecast.a3': 'The method predicts the next level of sales and does not add growth, so the three forecast months carry the same value.',
    'forecast.a4': 'No season, promotion or price change is taken into account. Real demand can move for reasons that are not in this data.',
    'forecast.badge': 'Estimate',
    'products.eyebrow': 'Products',
    'products.healthTitle': 'Product & Inventory Health',
    'products.perfTitle': 'Product Performance',
    'products.perfSub': 'Four distinct performance views',
    'products.bestSelling': 'Best Selling Product',
    'products.mostProfitable': 'Most Profitable',
    'products.topRevenue': 'Top Revenue',
    'products.slowMoving': 'Slow Moving Product',
    'products.unitsSold': 'Units Sold',
    'products.currentStock': 'Current Stock',
    'products.inventoryHealth': 'Inventory Health',
    'products.inventorySub': 'Current product availability',
    'products.healthy': 'Healthy Stock',
    'products.low': 'Low Stock',
    'products.out': 'Out of Stock',
    'products.totalProducts': 'Total Products',
    'customers.eyebrow': 'Customers',
    'customers.intelTitle': 'Customer Intelligence',
    'customers.topTitle': 'Top Customers Performance',
    'customers.topSub': 'Top five customers by total revenue',
    'customers.contribution': 'Contribution',
    'customers.health': 'Customer Health',
    'customers.active': 'Active Customers',
    'customers.inactive': 'Inactive Customers',
    'customers.ofTotal': 'of total customers',

    'cust.eyebrow': 'Customer Activity',
    'cust.title': 'Customers',
    'cust.sub': 'Every customer recorded in the system.',
    'cust.overview': 'Customer Overview',
    'cust.overviewSub': 'Based on recorded sales activity',
    'cust.searchPlaceholder': 'Search customer...',
    'cust.all': 'All Customers',
    'cust.activeOnly': 'Active only',
    'cust.inactiveOnly': 'Inactive only',
    'cust.phone': 'Phone',
    'cust.city': 'City',
    'cust.orders': 'Orders',
    'cust.spent': 'Total Spent',
    'cust.last': 'Last Purchase',
    'cust.details': 'Details',
    'cust.totalCustomers': 'Total Customers',
    'cust.topCustomer': 'Top Customer',
    'cust.totalOrders': 'Total Orders',
    'cust.totalSpent': 'Total Spent',
    'cust.avgOrder': 'Average Order',
    'cust.history': 'Purchase History',
    'cust.back': 'Back to customers',
    'cust.note': 'A customer counts as active when the last purchase is within 45 days of the latest recorded sale.',
    'cust.empty': 'No customer matches this search.',
    'cust.amount': 'Amount',

    'sales.eyebrow': 'Sales Analysis',
    'sales.title': 'Sales',
    'sales.sub': 'Every recorded transaction, with the profit it produced.',
    'sales.totalRevenue': 'Total Revenue',
    'sales.totalRevenueSub': 'Value of sold products',
    'sales.grossProfit': 'Gross Profit',
    'sales.grossProfitSub': 'Revenue minus product cost',
    'sales.grossMargin': 'Gross Margin',
    'sales.grossMarginSub': 'Profit generated from sales',
    'sales.totalOrders': 'Total Orders',
    'sales.totalOrdersSub': 'Recorded sales transactions',
    'sales.aov': 'Average Order Value',
    'sales.aovSub': 'Average transaction value',
    'sales.highest': 'Highest Sale',
    'sales.highestSub': 'Largest recorded transaction',
    'sales.insights': 'Sales Insights',
    'sales.insightsSub': 'Positive signals, opportunities and risks',
    'sales.trend': 'Sales Trend',
    'sales.increasing': 'Sales Increasing',
    'sales.decreasing': 'Sales Decreasing',
    'sales.steady': 'Sales Flat',
    'sales.opportunity': 'Opportunity',
    'sales.risk': 'Business Risk',
    'sales.opportunityText': 'gross profit in the latest month',
    'sales.riskText': 'represents {share} of total revenue',
    'sales.riskBalanced': 'Balanced Sales',
    'sales.riskConcentrated': 'Concentrated Sales',
    'sales.transactionsTitle': 'Sales Transactions',
    'sales.searchPlaceholder': 'Search by sale, customer or product',
    'sales.allMonths': 'All Months',
    'sales.saleId': 'Sale ID',
    'sales.unitPrice': 'Unit Price',
    'sales.productCost': 'Product Cost',
    'sales.gp': 'Gross Profit',
    'sales.empty': 'No transaction matches this search.',
    'sales.ofRevenue': 'of revenue',

    'prod.eyebrow': 'Inventory Management',
    'prod.title': 'Products',
    'prod.sub': 'Control product records, pricing and stock availability.',
    'prod.totalProducts': 'Total Products',
    'prod.totalProductsSub': 'Products in inventory',
    'prod.totalStock': 'Total Stock Units',
    'prod.totalStockSub': 'Units currently recorded',
    'prod.lowStock': 'Low Stock',
    'prod.lowStockSub': 'Products requiring attention',
    'prod.outStock': 'Out of Stock',
    'prod.outStockSub': 'Products currently unavailable',
    'prod.records': 'Product Inventory',
    'prod.recordsEyebrow': 'Product Records',
    'prod.recordsSub': 'Manage product information, prices and available stock',
    'prod.add': 'Add Product',
    'prod.editTitle': 'Edit Product',
    'prod.addTitle': 'New Product',
    'prod.searchPlaceholder': 'Search by product ID, name or category',
    'prod.allCategories': 'All Categories',
    'prod.id': 'Product ID',
    'prod.name': 'Product',
    'prod.actions': 'Actions',
    'prod.available': 'Available',
    'prod.low': 'Low Stock',
    'prod.out': 'Out of Stock',
    'prod.empty': 'No product matches this search.',
    'prod.recoTitle': 'Inventory Recommendations',
    'prod.recoSub': 'What to reorder, based on how fast each product sells',
    'prod.recoNote': 'The selling rate uses the last three recorded months. The suggested quantity covers the next 60 days at that rate. It is advice, not an automatic order.',
    'prod.urgency': 'Urgency',
    'prod.dailyRate': 'Per Day',
    'prod.cover': 'Days of Cover',
    'prod.reorder': 'Suggested Reorder',
    'prod.reason': 'Reason',
    'prod.uCritical': 'Critical',
    'prod.uHigh': 'High',
    'prod.uMedium': 'Medium',
    'prod.uOk': 'Fine',
    'prod.uIdle': 'Not selling',
    'prod.needName': 'Please type a product name.',
    'prod.needPrice': 'Selling price and cost must be numbers above zero.',

    'store.eyebrow': 'Sales Operations',
    'store.title': 'Admin Store',
    'store.sub': 'Select products, create orders and update the business data.',
    'store.admin': 'Admin Account',
    'store.adminRole': 'Company Administrator',
    'store.cart': 'Cart',
    'store.openCart': 'Open cart',
    'store.heroTitle': 'Admin Sales Store',
    'store.heroSub': 'Select products · Create orders · Update business data',
    'store.searchPlaceholder': 'Search by product name...',
    'store.addToCart': 'Add to Cart',
    'store.yourCart': 'Your Cart',
    'store.cartEmpty': 'The cart is empty. Add a product to start an order.',
    'store.remove': 'Remove',
    'store.customerDetails': 'Customer Details',
    'store.customerInfo': 'Customer Information',
    'store.name': 'Name',
    'store.phone': 'Phone',
    'store.city': 'City',
    'store.confirm': 'Confirm Order',
    'store.total': 'Total',
    'store.done': 'Order Completed',
    'store.doneText': 'The order was saved and the dashboard has been updated.',
    'store.newOrder': 'New Order',
    'store.needCustomer': 'Please fill in the customer name and phone.',
    'store.needCart': 'Add at least one product first.',
    'store.chooseExisting': 'Choose a saved customer or type a new one.',
    'store.existing': 'Saved customer',
    'store.stockLeft': 'Stock: {n}',
    'store.notEnough': 'Not enough stock for this quantity.',

    'rep.eyebrow': 'Management Reporting',
    'rep.title': 'Reports',
    'rep.sub': 'Monthly management analysis with clear, verifiable calculations.',
    'rep.print': 'Print / Save PDF',
    'rep.period': 'Report Period',
    'rep.periodSub': 'Select a month and compare it with the previous calendar month.',
    'rep.type': 'Period Type',
    'rep.monthly': 'Monthly Report',
    'rep.month': 'Report Month',
    'rep.generate': 'Generate Report',
    'rep.headTitle': 'Company Performance Dashboard',
    'rep.headSub': 'Management Analytical Report',
    'rep.periodLabel': 'Reporting period',
    'rep.comparedWith': 'Compared with',
    'rep.execTitle': 'Executive KPI Overview',
    'rep.execSub': 'A quick summary of the most important indicators, compared with the previous month.',
    'rep.live': 'Live System Data',
    'rep.n1': 'The system records {revenue} of revenue and {profit} of gross profit in {month}.',
    'rep.n2': 'Revenue changed by {growth} compared with {previous}, and orders reached {orders}.',
    'rep.n3': 'The current inventory snapshot shows {attention} of products that need attention ({low} low stock and {out} out of stock).',
    'rep.calcTitle': 'KPI Calculation & Interpretation',
    'rep.calcSub': 'This part explains what each indicator means, how it is calculated, and how to read the result.',
    'rep.meaning': 'Meaning',
    'rep.formula': 'Formula',
    'rep.result': 'Result',
    'rep.interpretation': 'Interpretation',
    'rep.custTitle': 'Customer Performance',
    'rep.custSub': 'How much of the month came from the customer base.',
    'rep.purchasing': 'Purchasing Customers',
    'rep.revPerCustomer': 'Revenue per Purchasing Customer',
    'rep.topContribution': 'Top Customer Contribution',
    'rep.topTable': 'Top Customers',
    'rep.rank': 'Rank',
    'rep.revShare': 'Revenue Share',
    'rep.prodTitle': 'Product Performance',
    'rep.prodSub': 'Units sold and revenue by product.',
    'rep.unitsSold': 'Units Sold',
    'rep.contributing': 'Products Contributing to Sales',
    'rep.invTitle': 'Inventory Health',
    'rep.invSub': 'Stock is a snapshot taken now; there are no historical month-end balances in the system.',
    'rep.healthyRate': 'Healthy Stock Rate',
    'rep.attentionRate': 'Inventory Attention Rate',
    'rep.healthyProducts': 'Healthy Products',
    'rep.inventoryAtCost': 'Inventory at Cost',
    'rep.lowTable': 'Low Stock / Out of Stock',
    'rep.threshold': 'Low stock threshold = 5 units or fewer',
    'rep.stockUnits': 'Stock Units',
    'rep.forecastTitle': 'Sales Forecast',
    'rep.forecastSub': 'Estimate for the next three months, with the assumptions behind it.',
    'rep.recoTitle': 'Inventory Recommendations',
    'rep.recoSub': 'Suggested reorder quantities, most urgent first.',
    'rep.findTitle': 'Key Management Findings',
    'rep.findSub': 'What the numbers above mean for the business.',
    'rep.f1': 'Revenue Movement',
    'rep.f2': 'Profitability',
    'rep.f3': 'Customer Contribution',
    'rep.f4': 'Product Mix',
    'rep.footer': 'Prepared from the data recorded in the system. Figures are rounded for reading.',
    'rep.reset': 'Reset demo data',
    'rep.export': 'Export data',
    'rep.import': 'Import data',
    'rep.importFailed': 'This file is not a valid backup.',
    'sales.transactionsEyebrow': 'Transactions',
    'rep.resetConfirm': 'Put the demo data back to its original state? Orders you placed will be removed.',
    'rep.empty': 'There are no sales recorded in this month.',

    'pill.active': 'Active',
    'pill.inactive': 'Inactive',
    'login.forgotNote': 'This is a demo copy without an email server. Use the account printed on this card.',
    'forecast.monthsUsed': 'Months used',
    'rep.calcEyebrow': 'Calculation Guide',
    'rep.findEyebrow': 'Management',
    'rep.mRevenue': 'The value of everything sold in the period.',
    'rep.mOrders': 'The number of sales transactions recorded.',
    'rep.mProfit': 'What is left from revenue after the product cost is taken out.',
    'rep.mMargin': 'The profit on every 1 EGP of sales.',
    'rep.mAov': 'The average value of one sales transaction.',
    'rep.iRevenue': 'Revenue is {growth} compared with {previous}. This is the money the company collected in the month.',
    'rep.iOrders': 'Orders are {growth} compared with {previous}. More orders at a similar price means more customers buying.',
    'rep.iProfit': 'Gross profit is {growth} compared with last month. Profit grows when the mix moves towards higher margin products.',
    'rep.iMargin': 'The margin is {margin}, a change of {points}. A small drop means products were sold at a thinner markup.',
    'rep.iAov': 'The average order is {growth} compared with {previous}, so customers are spending a similar amount per order.',
    'rep.f1text': 'Revenue is {growth} compared with {previous}. The movement comes from the number of orders and the average order value together.',
    'rep.f2text': 'The margin is {margin} against {previous} last month, a change of {points}. Profit follows revenue but also depends on which products sold.',
    'rep.f3text': 'The top customer is {name}, with {share} of this month revenue. A large share from one customer is a risk to watch.',
    'rep.f4text': 'The strongest category is {category}, with {share} of revenue. A wide mix protects sales when one category slows down.',
    'prod.rIdle': 'No sales in the last three months and {stock} units still in stock. A discount is more useful than a reorder.',
    'prod.rCritical': 'Out of stock. It sold {units} units in the last three months, so order {reorder} to cover the next 60 days.',
    'prod.rHigh': 'Only {stock} left, and it sold {units} units in the last three months, about {cover} days of cover. Order {reorder}.',
    'prod.rMedium': '{stock} in stock and about {cover} days of cover at the rate it sold {units} units in the last three months. A small order of {reorder} keeps it safe.',
    'prod.rOk': 'Stock covers about {cover} days at the current selling rate. No reorder needed now.',

    'page.title.dashboard': 'Dashboard - Company Performance',
    'page.title.customers': 'Customers - Company Performance',
    'page.title.sales': 'Sales - Company Performance',
    'page.title.products': 'Products - Company Performance',
    'page.title.store': 'Store - Company Performance',
    'page.title.reports': 'Reports - Company Performance',
    'page.title.login': 'Login - Company Performance'
  },

  ar: {
    'brand.name': 'الشركة',
    'brand.sub': 'النظام',
    'nav.dashboard': 'لوحة المعلومات',
    'nav.customers': 'العملاء',
    'nav.sales': 'المبيعات',
    'nav.products': 'المنتجات',
    'nav.store': 'المتجر',
    'nav.reports': 'التقارير',
    'sidebar.language': 'اللغة',
    'sidebar.logout': 'تسجيل الخروج',
    'common.egp': 'جنيه',
    'common.vs': 'مقابل',
    'common.pp': 'نقطة مئوية',
    'common.customerId': 'رقم العميل',
    'cat.mobile': 'الأجهزة المحمولة',
    'cat.computers': 'الحاسبات',
    'cat.displays': 'الشاشات',
    'cat.office': 'معدات المكتب',
    'cat.storage': 'وحدات التخزين',
    'cat.accessories': 'الملحقات',
    'cat.power': 'الطاقة',
    'cat.networking': 'الشبكات',
    'rep.fRevenue': 'الإيراد = مجموع (الكمية × سعر الوحدة)',
    'rep.fOrders': 'إجمالي الطلبات = عدد الصفقات',
    'rep.fProfit': 'إجمالي الربح = الإيراد − التكلفة',
    'rep.fMargin': 'هامش الربح = (إجمالي الربح ÷ الإيراد) × 100',
    'rep.fAov': 'متوسط قيمة الطلب = الإيراد ÷ إجمالي الطلبات',
    'common.orders': 'طلب',
    'common.products': 'منتج',
    'common.units': 'وحدة',
    'common.egpShort': 'جنيه',
    'common.view': 'عرض',
    'common.edit': 'تعديل',
    'common.delete': 'حذف',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.search': 'بحث',
    'common.all': 'الكل',
    'common.back': 'رجوع',
    'common.previous': 'السابق',
    'common.current': 'الحالي',
    'common.difference': 'الفرق',
    'common.growth': 'النمو',
    'common.total': 'الإجمالي',
    'common.product': 'المنتج',
    'common.category': 'الفئة',
    'common.stock': 'المخزون',
    'common.status': 'الحالة',
    'common.date': 'التاريخ',
    'common.customer': 'العميل',
    'common.qty': 'الكمية',
    'common.revenue': 'الإيراد',
    'common.profit': 'إجمالي الربح',
    'common.none': 'لا يوجد شيء لعرضه بعد.',
    'common.na': 'غير متاح',
    'common.price': 'سعر البيع',
    'common.cost': 'سعر التكلفة',
    'common.margin': 'الهامش',
    'common.share': 'النسبة',
    'common.confirmDelete': 'هل تريد حذف هذا السجل؟ لا يمكن التراجع.',

    'login.title': 'أهلاً بعودتك',
    'login.sub': 'من فضلك سجّل الدخول إلى حسابك',
    'login.email': 'البريد الإلكتروني',
    'login.password': 'كلمة المرور',
    'login.forgot': 'نسيت كلمة المرور؟',
    'login.button': 'تسجيل الدخول',
    'login.error': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    'login.demoTitle': 'حساب تجريبي',
    'login.demoText': 'البريد admin@company.com وكلمة المرور admin123. هذه بيانات حساب تجريبي لعرض المشروع وليست حساباً حقيقياً.',

    'dashboard.eyebrow': 'الإدارة',
    'dashboard.title': 'لوحة المعلومات',
    'dashboard.sub': 'نظرة واضحة على أداء الشركة.',
    'dashboard.active': 'النظام يعمل',
    'snapshot.eyebrow': 'لمحة عن الشركة',
    'snapshot.title': 'النظرة التنفيذية',
    'kpi.revenue': 'إجمالي الإيرادات',
    'kpi.profit': 'إجمالي الربح',
    'kpi.orders': 'إجمالي الطلبات',
    'kpi.aov': 'متوسط قيمة الطلب',
    'kpi.customers': 'مؤشر العملاء',
    'kpi.inventory': 'قيمة المخزون',
    'kpi.vsPrevious': 'مقارنة بالشهر السابق',
    'kpi.profitMargin': 'هامش الربح',
    'kpi.activeCustomers': 'عملاء نشطون',
    'kpi.activeShare': 'نشط',
    'kpi.healthyShare': 'سليم',
    'kpi.healthyUnits': 'وحدة سليمة',
    'kpi.customersCount': 'عميل',
    'perf.eyebrow': 'الأداء',
    'perf.title': 'أداء المبيعات',
    'perf.trend': 'اتجاه المبيعات الشهري',
    'perf.trendSub': 'حركة المبيعات خلال الشهور',
    'perf.revenue': 'الإيرادات',
    'perf.profit': 'إجمالي الربح',
    'perf.transactions': 'عمليات البيع',
    'perf.byCategory': 'الإيرادات حسب الفئة',
    'perf.byCategorySub': 'توزيع الإيرادات على فئات المنتجات',
    'perf.totalRevenue': 'إجمالي الإيرادات',
    'perf.momentum': 'زخم نمو المبيعات',
    'perf.momentumSub': 'نمو الإيرادات مقارنة بالشهر السابق',
    'perf.latestGrowth': 'آخر نمو',
    'perf.revenueMix': 'مزيج الإيرادات',
    'perf.growthPct': 'نمو الإيرادات %',
    'perf.months': 'الشهور',
    'forecast.eyebrow': 'التنبؤ',
    'forecast.title': 'توقع المبيعات',
    'forecast.sub': 'تقدير الشهور الثلاثة القادمة من الشهور المسجلة',
    'forecast.history': 'الإيرادات الفعلية',
    'forecast.estimate': 'التوقع (تقديري)',
    'forecast.method': 'الطريقة',
    'forecast.methodValue': 'تمهيد أسي بسيط بمعامل ألفا 0.4',
    'forecast.error': 'متوسط الخطأ على الشهور المسجلة',
    'forecast.nextMonth': 'تقدير الشهر القادم',
    'forecast.assumptions': 'الافتراضات',
    'forecast.a1': 'التقدير مبني على الشهور الثمانية المسجلة فقط. التقرير يطلب اثني عشر شهراً على الأقل، لذلك اقرأ هذه الأرقام كاتجاه وليس كوعد.',
    'forecast.a2': 'شهر أغسطس 2026 أكبر بكثير من الشهور التي قبله، لذلك يقع التقدير بين المتوسط الأخير وهذا الشهر.',
    'forecast.a3': 'الطريقة تتوقع مستوى المبيعات القادم ولا تضيف نمواً، لذلك الشهور الثلاثة تحمل نفس القيمة.',
    'forecast.a4': 'لا يوجد حساب للموسمية أو العروض أو تغير الأسعار. الطلب الحقيقي قد يتغير لأسباب غير موجودة في هذه البيانات.',
    'forecast.badge': 'تقديري',
    'products.eyebrow': 'المنتجات',
    'products.healthTitle': 'صحة المنتجات والمخزون',
    'products.perfTitle': 'أداء المنتجات',
    'products.perfSub': 'أربع زوايا مختلفة للأداء',
    'products.bestSelling': 'الأكثر مبيعاً',
    'products.mostProfitable': 'الأكثر ربحية',
    'products.topRevenue': 'الأعلى إيراداً',
    'products.slowMoving': 'بطيء الحركة',
    'products.unitsSold': 'الوحدات المبيعة',
    'products.currentStock': 'المخزون الحالي',
    'products.inventoryHealth': 'صحة المخزون',
    'products.inventorySub': 'توافر المنتجات حالياً',
    'products.healthy': 'مخزون سليم',
    'products.low': 'مخزون منخفض',
    'products.out': 'نفد المخزون',
    'products.totalProducts': 'إجمالي المنتجات',
    'customers.eyebrow': 'العملاء',
    'customers.intelTitle': 'تحليل العملاء',
    'customers.topTitle': 'أفضل العملاء',
    'customers.topSub': 'أعلى خمسة عملاء بالإيراد',
    'customers.contribution': 'المساهمة',
    'customers.health': 'صحة العملاء',
    'customers.active': 'عملاء نشطون',
    'customers.inactive': 'عملاء غير نشطين',
    'customers.ofTotal': 'من إجمالي العملاء',

    'cust.eyebrow': 'نشاط العملاء',
    'cust.title': 'العملاء',
    'cust.sub': 'كل عميل مسجل في النظام.',
    'cust.overview': 'نظرة عامة على العملاء',
    'cust.overviewSub': 'بناءً على المبيعات المسجلة',
    'cust.searchPlaceholder': 'ابحث عن عميل...',
    'cust.all': 'كل العملاء',
    'cust.activeOnly': 'النشطون فقط',
    'cust.inactiveOnly': 'غير النشطين فقط',
    'cust.phone': 'الهاتف',
    'cust.city': 'المدينة',
    'cust.orders': 'الطلبات',
    'cust.spent': 'إجمالي المشتريات',
    'cust.last': 'آخر شراء',
    'cust.details': 'التفاصيل',
    'cust.totalCustomers': 'إجمالي العملاء',
    'cust.topCustomer': 'أفضل عميل',
    'cust.totalOrders': 'إجمالي الطلبات',
    'cust.totalSpent': 'إجمالي المشتريات',
    'cust.avgOrder': 'متوسط الطلب',
    'cust.history': 'سجل المشتريات',
    'cust.back': 'رجوع إلى العملاء',
    'cust.note': 'يُعد العميل نشطاً إذا كان آخر شراء له خلال 45 يوماً من آخر عملية بيع مسجلة.',
    'cust.empty': 'لا يوجد عميل مطابق للبحث.',
    'cust.amount': 'المبلغ',

    'sales.eyebrow': 'تحليل المبيعات',
    'sales.title': 'المبيعات',
    'sales.sub': 'كل عملية بيع مسجلة، مع الربح الذي أنتجته.',
    'sales.totalRevenue': 'إجمالي الإيرادات',
    'sales.totalRevenueSub': 'قيمة المنتجات المبيعة',
    'sales.grossProfit': 'إجمالي الربح',
    'sales.grossProfitSub': 'الإيراد ناقص تكلفة المنتج',
    'sales.grossMargin': 'هامش الربح',
    'sales.grossMarginSub': 'الربح الناتج عن المبيعات',
    'sales.totalOrders': 'إجمالي الطلبات',
    'sales.totalOrdersSub': 'عمليات البيع المسجلة',
    'sales.aov': 'متوسط قيمة الطلب',
    'sales.aovSub': 'متوسط قيمة العملية',
    'sales.highest': 'أكبر عملية بيع',
    'sales.highestSub': 'أكبر عملية مسجلة',
    'sales.insights': 'قراءات المبيعات',
    'sales.insightsSub': 'إشارات إيجابية وفرص ومخاطر',
    'sales.trend': 'اتجاه المبيعات',
    'sales.increasing': 'المبيعات ترتفع',
    'sales.decreasing': 'المبيعات تنخفض',
    'sales.steady': 'المبيعات ثابتة',
    'sales.opportunity': 'فرصة',
    'sales.risk': 'مخاطرة',
    'sales.opportunityText': 'إجمالي ربح في آخر شهر',
    'sales.riskText': 'يمثل {share} من إجمالي الإيرادات',
    'sales.riskBalanced': 'مبيعات متوازنة',
    'sales.riskConcentrated': 'مبيعات مركزة',
    'sales.transactionsTitle': 'عمليات البيع',
    'sales.searchPlaceholder': 'ابحث برقم العملية أو العميل أو المنتج',
    'sales.allMonths': 'كل الشهور',
    'sales.saleId': 'رقم العملية',
    'sales.unitPrice': 'سعر الوحدة',
    'sales.productCost': 'تكلفة المنتج',
    'sales.gp': 'إجمالي الربح',
    'sales.empty': 'لا توجد عملية مطابقة للبحث.',
    'sales.ofRevenue': 'من الإيراد',

    'prod.eyebrow': 'إدارة المخزون',
    'prod.title': 'المنتجات',
    'prod.sub': 'التحكم في بيانات المنتجات والأسعار وتوافر المخزون.',
    'prod.totalProducts': 'إجمالي المنتجات',
    'prod.totalProductsSub': 'منتجات في المخزون',
    'prod.totalStock': 'إجمالي وحدات المخزون',
    'prod.totalStockSub': 'الوحدات المسجلة حالياً',
    'prod.lowStock': 'مخزون منخفض',
    'prod.lowStockSub': 'منتجات تحتاج متابعة',
    'prod.outStock': 'نفد المخزون',
    'prod.outStockSub': 'منتجات غير متاحة حالياً',
    'prod.records': 'سجل المنتجات',
    'prod.recordsEyebrow': 'سجلات المنتجات',
    'prod.recordsSub': 'إدارة بيانات المنتجات والأسعار والمخزون المتاح',
    'prod.add': 'إضافة منتج',
    'prod.editTitle': 'تعديل المنتج',
    'prod.addTitle': 'منتج جديد',
    'prod.searchPlaceholder': 'ابحث برقم المنتج أو الاسم أو الفئة',
    'prod.allCategories': 'كل الفئات',
    'prod.id': 'رقم المنتج',
    'prod.name': 'المنتج',
    'prod.actions': 'إجراءات',
    'prod.available': 'متاح',
    'prod.low': 'مخزون منخفض',
    'prod.out': 'نفد المخزون',
    'prod.empty': 'لا يوجد منتج مطابق للبحث.',
    'prod.recoTitle': 'توصيات المخزون',
    'prod.recoSub': 'ما يجب إعادة طلبه، بناءً على سرعة بيع كل منتج',
    'prod.recoNote': 'معدل البيع محسوب من آخر ثلاثة شهور مسجلة، والكمية المقترحة تغطي الستين يوماً القادمة بهذا المعدل. هذه توصية وليست طلباً تلقائياً.',
    'prod.urgency': 'الأولوية',
    'prod.dailyRate': 'في اليوم',
    'prod.cover': 'أيام التغطية',
    'prod.reorder': 'الكمية المقترحة',
    'prod.reason': 'السبب',
    'prod.uCritical': 'حرج',
    'prod.uHigh': 'مرتفع',
    'prod.uMedium': 'متوسط',
    'prod.uOk': 'جيد',
    'prod.uIdle': 'لا يتحرك',
    'prod.needName': 'اكتب اسم المنتج.',
    'prod.needPrice': 'سعر البيع والتكلفة يجب أن يكونا رقمين أكبر من صفر.',

    'store.eyebrow': 'عمليات البيع',
    'store.title': 'متجر الإدارة',
    'store.sub': 'اختر المنتجات وأنشئ الطلبات وحدّث بيانات العمل.',
    'store.admin': 'حساب المدير',
    'store.adminRole': 'مدير الشركة',
    'store.cart': 'السلة',
    'store.openCart': 'افتح السلة',
    'store.heroTitle': 'متجر مبيعات الإدارة',
    'store.heroSub': 'اختر المنتجات · أنشئ الطلبات · حدّث بيانات العمل',
    'store.searchPlaceholder': 'ابحث باسم المنتج...',
    'store.addToCart': 'أضف إلى السلة',
    'store.yourCart': 'سلتك',
    'store.cartEmpty': 'السلة فارغة. أضف منتجاً لبدء الطلب.',
    'store.remove': 'إزالة',
    'store.customerDetails': 'بيانات العميل',
    'store.customerInfo': 'معلومات العميل',
    'store.name': 'الاسم',
    'store.phone': 'الهاتف',
    'store.city': 'المدينة',
    'store.confirm': 'تأكيد الطلب',
    'store.total': 'الإجمالي',
    'store.done': 'تم إنشاء الطلب',
    'store.doneText': 'تم حفظ الطلب وتحديث لوحة المعلومات.',
    'store.newOrder': 'طلب جديد',
    'store.needCustomer': 'اكتب اسم العميل ورقم الهاتف.',
    'store.needCart': 'أضف منتجاً واحداً على الأقل.',
    'store.chooseExisting': 'اختر عميلاً محفوظاً أو اكتب عميلاً جديداً.',
    'store.existing': 'عميل محفوظ',
    'store.stockLeft': 'المخزون: {n}',
    'store.notEnough': 'المخزون غير كافٍ لهذه الكمية.',

    'rep.eyebrow': 'تقارير الإدارة',
    'rep.title': 'التقارير',
    'rep.sub': 'تحليل شهري للإدارة بحسابات واضحة وقابلة للتحقق.',
    'rep.print': 'طباعة / حفظ PDF',
    'rep.period': 'فترة التقرير',
    'rep.periodSub': 'اختر شهراً وقارنه بالشهر السابق.',
    'rep.type': 'نوع الفترة',
    'rep.monthly': 'تقرير شهري',
    'rep.month': 'شهر التقرير',
    'rep.generate': 'إنشاء التقرير',
    'rep.headTitle': 'لوحة أداء الشركة',
    'rep.headSub': 'تقرير تحليلي إداري',
    'rep.periodLabel': 'فترة التقرير',
    'rep.comparedWith': 'مقارنة بـ',
    'rep.execTitle': 'ملخص مؤشرات الأداء',
    'rep.execSub': 'ملخص سريع لأهم المؤشرات مقارنة بالشهر السابق.',
    'rep.live': 'بيانات النظام الحالية',
    'rep.n1': 'سجّل النظام إيرادات بقيمة {revenue} وإجمالي ربح {profit} في {month}.',
    'rep.n2': 'تغيرت الإيرادات بنسبة {growth} مقارنة بـ {previous}، ووصل عدد الطلبات إلى {orders}.',
    'rep.n3': 'تُظهر لقطة المخزون الحالية أن {attention} من المنتجات تحتاج متابعة ({low} مخزون منخفض و{out} نفد مخزونها).',
    'rep.calcTitle': 'حساب المؤشرات وتفسيرها',
    'rep.calcSub': 'يشرح هذا الجزء معنى كل مؤشر وطريقة حسابه وكيفية قراءة النتيجة.',
    'rep.meaning': 'المعنى',
    'rep.formula': 'المعادلة',
    'rep.result': 'النتيجة',
    'rep.interpretation': 'التفسير',
    'rep.custTitle': 'أداء العملاء',
    'rep.custSub': 'كم جاء من إيراد الشهر من قاعدة العملاء.',
    'rep.purchasing': 'عملاء اشتروا',
    'rep.revPerCustomer': 'الإيراد لكل عميل مشترٍ',
    'rep.topContribution': 'مساهمة أفضل عميل',
    'rep.topTable': 'أفضل العملاء',
    'rep.rank': 'الترتيب',
    'rep.revShare': 'نسبة الإيراد',
    'rep.prodTitle': 'أداء المنتجات',
    'rep.prodSub': 'الوحدات المبيعة والإيراد لكل منتج.',
    'rep.unitsSold': 'الوحدات المبيعة',
    'rep.contributing': 'منتجات ساهمت في المبيعات',
    'rep.invTitle': 'صحة المخزون',
    'rep.invSub': 'المخزون لقطة حالية وقت إنشاء التقرير، ولا توجد أرصدة تاريخية لنهاية الشهور داخل النظام.',
    'rep.healthyRate': 'نسبة المخزون السليم',
    'rep.attentionRate': 'نسبة المخزون الذي يحتاج متابعة',
    'rep.healthyProducts': 'منتجات بمخزون سليم',
    'rep.inventoryAtCost': 'قيمة المخزون بالتكلفة',
    'rep.lowTable': 'مخزون منخفض / نفد',
    'rep.threshold': 'حد المخزون المنخفض = 5 وحدات أو أقل',
    'rep.stockUnits': 'وحدات المخزون',
    'rep.forecastTitle': 'توقع المبيعات',
    'rep.forecastSub': 'تقدير الشهور الثلاثة القادمة مع الافتراضات التي بني عليها.',
    'rep.recoTitle': 'توصيات المخزون',
    'rep.recoSub': 'كميات إعادة الطلب المقترحة، الأكثر إلحاحاً أولاً.',
    'rep.findTitle': 'أهم النتائج الإدارية',
    'rep.findSub': 'ماذا تعني الأرقام السابقة للعمل.',
    'rep.f1': 'حركة الإيرادات',
    'rep.f2': 'الربحية',
    'rep.f3': 'مساهمة العملاء',
    'rep.f4': 'مزيج المنتجات',
    'rep.footer': 'أُعد هذا التقرير من البيانات المسجلة في النظام، والأرقام مقربة للقراءة.',
    'rep.reset': 'إعادة بيانات العرض',
    'rep.export': 'تصدير البيانات',
    'rep.import': 'استيراد البيانات',
    'rep.importFailed': 'هذا الملف ليس نسخة احتياطية صحيحة.',
    'sales.transactionsEyebrow': 'العمليات',
    'rep.resetConfirm': 'إرجاع البيانات التجريبية إلى حالتها الأصلية؟ سيتم حذف الطلبات التي أنشأتها.',
    'rep.empty': 'لا توجد مبيعات مسجلة في هذا الشهر.',

    'pill.active': 'نشط',
    'pill.inactive': 'غير نشط',
    'login.forgotNote': 'هذه نسخة تجريبية بدون سيرفر بريد. استخدم الحساب المكتوب على هذه البطاقة.',
    'forecast.monthsUsed': 'عدد الشهور المستخدمة',
    'rep.calcEyebrow': 'دليل الحساب',
    'rep.findEyebrow': 'الإدارة',
    'rep.mRevenue': 'قيمة كل ما تم بيعه في الفترة.',
    'rep.mOrders': 'عدد عمليات البيع المسجلة.',
    'rep.mProfit': 'ما يتبقى من الإيراد بعد خصم تكلفة المنتجات.',
    'rep.mMargin': 'الربح من كل جنيه مبيعات.',
    'rep.mAov': 'متوسط قيمة العملية الواحدة.',
    'rep.iRevenue': 'تغيرت الإيرادات بنسبة {growth} مقارنة بـ {previous}، وهي الأموال التي حصلت عليها الشركة في الشهر.',
    'rep.iOrders': 'تغير عدد الطلبات بنسبة {growth} مقارنة بـ {previous}. زيادة الطلبات بنفس السعر تعني عملاء أكثر يشترون.',
    'rep.iProfit': 'تغير إجمالي الربح بنسبة {growth} مقارنة بالشهر السابق. الربح يزيد عندما يتحرك المزيج نحو منتجات بهامش أعلى.',
    'rep.iMargin': 'الهامش الآن {margin} بتغير {points}. الانخفاض البسيط يعني أن المنتجات بيعت بهامش أقل.',
    'rep.iAov': 'تغير متوسط الطلب بنسبة {growth} مقارنة بـ {previous}، أي أن العملاء ينفقون مبلغاً قريباً لكل طلب.',
    'rep.f1text': 'تغيرت الإيرادات بنسبة {growth} مقارنة بـ {previous}. الحركة ناتجة عن عدد الطلبات ومتوسط قيمة الطلب معاً.',
    'rep.f2text': 'الهامش الآن {margin} مقابل {previous} الشهر الماضي، بتغير {points}. الربح يتبع الإيراد لكنه يعتمد أيضاً على المنتجات التي بيعت.',
    'rep.f3text': 'أفضل عميل هو {name} ويمثل {share} من إيراد هذا الشهر. ارتفاع نسبة عميل واحد يمثل مخاطرة تحتاج متابعة.',
    'rep.f4text': 'أقوى فئة هي {category} وتمثل {share} من الإيراد. تنوع المزيج يحمي المبيعات عند تباطؤ فئة واحدة.',
    'prod.rIdle': 'لا مبيعات في آخر ثلاثة شهور وما زال في المخزون {stock} وحدة. الخصم أنفع من إعادة الطلب.',
    'prod.rCritical': 'نفد المخزون وقد باع {units} وحدة في آخر ثلاثة شهور، اطلب {reorder} لتغطية الستين يوماً القادمة.',
    'prod.rHigh': 'لم يتبق سوى {stock} وقد باع {units} وحدة في آخر ثلاثة شهور، أي تغطية {cover} يوماً. اطلب {reorder}.',
    'prod.rMedium': 'في المخزون {stock} وتغطية {cover} يوماً بمعدل بيعه {units} وحدة في آخر ثلاثة شهور. طلب صغير بمقدار {reorder} يبقي الأمر آمناً.',
    'prod.rOk': 'المخزون يغطي نحو {cover} يوماً بمعدل البيع الحالي. لا حاجة لإعادة طلب الآن.',

    'page.title.dashboard': 'لوحة المعلومات - أداء الشركة',
    'page.title.customers': 'العملاء - أداء الشركة',
    'page.title.sales': 'المبيعات - أداء الشركة',
    'page.title.products': 'المنتجات - أداء الشركة',
    'page.title.store': 'المتجر - أداء الشركة',
    'page.title.reports': 'التقارير - أداء الشركة',
    'page.title.login': 'تسجيل الدخول - أداء الشركة'
  }
};

function t(key) {
  var lang = getLang();
  var table = STRINGS[lang] || STRINGS.en;
  if (table[key] !== undefined) {
    return table[key];
  }
  if (STRINGS.en[key] !== undefined) {
    return STRINGS.en[key];
  }
  return key;
}

// t() with {placeholders} filled in
function tFill(key, values) {
  var text = t(key);
  for (var name in values) {
    if (values.hasOwnProperty(name)) {
      text = text.split('{' + name + '}').join(values[name]);
    }
  }
  return text;
}

// ------------------------------------------------------------------ shell

function buildSidebar(active) {
  var items = [
    { id: 'dashboard', href: 'dashboard.html', icon: 'dashboard' },
    { id: 'customers', href: 'customers.html', icon: 'customers' },
    { id: 'sales', href: 'sales.html', icon: 'sales' },
    { id: 'products', href: 'products.html', icon: 'products' },
    { id: 'store', href: 'store.html', icon: 'store' },
    { id: 'reports', href: 'reports.html', icon: 'reports' }
  ];

  var html = ['<div class="brand"><div class="brand-mark">' + ICONS.logo + '</div><div>' +
    '<div class="brand-name" data-i18n="brand.name">' + t('brand.name') + '</div>' +
    '<span class="brand-sub" data-i18n="brand.sub">' + t('brand.sub') + '</span></div></div>'];

  html.push('<nav class="nav">');
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    html.push('<a href="' + item.href + '" class="' + (item.id === active ? 'active' : '') + '">' +
      ICONS[item.icon] + '<span data-i18n="nav.' + item.id + '">' + t('nav.' + item.id) + '</span></a>');
  }
  html.push('</nav>');

  html.push('<div class="sidebar-foot">');
  html.push('<label for="langSelect" data-i18n="sidebar.language">' + t('sidebar.language') + '</label>');
  html.push('<select id="langSelect" class="lang-select">');
  html.push('<option value="en">English</option>');
  html.push('<option value="ar">العربية</option>');
  html.push('</select>');
  html.push('<button type="button" class="logout-btn" id="logoutBtn">' + ICONS.logout +
    '<span data-i18n="sidebar.logout">' + t('sidebar.logout') + '</span></button>');
  html.push('</div>');

  var box = document.getElementById('sidebar');
  box.className = 'sidebar';
  box.innerHTML = html.join('');

  document.getElementById('langSelect').value = getLang();
  document.getElementById('langSelect').onchange = function () {
    saveLang(this.value);
    applyLanguage();
  };
  document.getElementById('logoutBtn').onclick = function () {
    logOut();
    location.href = 'index.html';
  };
}

// Translate the static markup and let the page redraw its own parts.
function applyLanguage() {
  var lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  var nodes = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < nodes.length; i++) {
    nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
  }

  var holders = document.querySelectorAll('[data-i18n-placeholder]');
  for (var h = 0; h < holders.length; h++) {
    holders[h].setAttribute('placeholder', t(holders[h].getAttribute('data-i18n-placeholder')));
  }

  if (typeof window.renderPage === 'function') {
    window.renderPage();
  }
}

function initShell(active) {
  if (!isLoggedIn()) {
    location.replace('index.html');
    return false;
  }
  buildSidebar(active);
  buildMobileBar();
  applyLanguage();

  // The back button can bring a page back from the browser cache without
  // running the code above again, so check the session once more on show.
  window.addEventListener('pageshow', function () {
    if (!isLoggedIn()) {
      location.replace('index.html');
    }
  });

  return true;
}

// On a phone the sidebar would cover the whole screen, so it slides in from the
// side behind a menu button. Both the bar and the shade are hidden on desktop
// by the stylesheet, so the wide layout does not change.
function buildMobileBar() {
  var bar = document.createElement('div');
  bar.className = 'mobile-bar';
  bar.innerHTML =
    '<button type="button" class="menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
    '<path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
    '<div><div class="brand-name" data-i18n="brand.name">' + t('brand.name') + '</div>' +
    '<span class="brand-sub" data-i18n="brand.sub">' + t('brand.sub') + '</span></div>';

  var shade = document.createElement('div');
  shade.className = 'sidebar-shade';
  shade.id = 'sidebarShade';

  var main = document.querySelector('.main');
  document.body.insertBefore(bar, main);
  document.body.insertBefore(shade, main);

  document.getElementById('menuBtn').onclick = function () {
    var open = document.body.classList.toggle('nav-open');
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  shade.onclick = function () {
    document.body.classList.remove('nav-open');
    document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
  };
}

// A wide table would push the whole page sideways on a phone. Each one gets its
// own scroll box instead. On desktop the box is exactly as wide as the table,
// so nothing moves.
function wrapTables() {
  var tables = document.querySelectorAll('table.table');
  for (var i = 0; i < tables.length; i++) {
    var table = tables[i];
    if (table.parentNode && table.parentNode.className === 'table-wrap') {
      continue;
    }
    var wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  }
}

// ---------------------------------------------------------------- helpers

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Category names are stored on the product in English. The screen shows them
// in the language that is selected, and anything the map does not know is
// printed exactly as it was stored.
var CATEGORY_KEYS = {
  'Mobile Devices': 'cat.mobile',
  'Computers': 'cat.computers',
  'Displays': 'cat.displays',
  'Office Equipment': 'cat.office',
  'Storage': 'cat.storage',
  'Accessories': 'cat.accessories',
  'Power': 'cat.power',
  'Networking': 'cat.networking'
};

function categoryName(name) {
  var key = CATEGORY_KEYS[name];
  return key ? t(key) : name;
}

function categoryIcon(category) {
  return CATEGORY_ICONS[category] || ICONS.box;
}

function deltaClass(value) {
  if (value === null || value === undefined) {
    return 'flat';
  }
  if (value > 0.05) {
    return 'up';
  }
  if (value < -0.05) {
    return 'down';
  }
  return 'flat';
}

// The invisible characters around the number keep "+538.6%" in one piece
// when the page is right to left.
function deltaText(value) {
  if (value === null || value === undefined) {
    return t('common.na');
  }
  var arrow = value > 0 ? '↑ ' : (value < 0 ? '↓ ' : '');
  var sign = value > 0 ? '+' : '';
  return arrow + '\u2066' + sign + value.toFixed(1) + '%\u2069';
}

function deltaHtml(value, suffix) {
  var cls = deltaClass(value);
  return '<span class="delta ' + cls + '">' + deltaText(value) + (suffix ? ' ' + suffix : '') + '</span>';
}

// "2026-08 vs 2026-07". Each month is wrapped in an isolate so the pair stays
// in one piece on a right to left page, and the word between them follows the
// language.
function monthFooter(current, previous) {
  if (!current) {
    return '';
  }
  if (!previous) {
    return '\u2066' + current + '\u2069';
  }
  return '\u2066' + current + '\u2069 ' + t('common.vs') + ' \u2066' + previous + '\u2069';
}

function statusPill(status) {
  if (status === 'out') {
    return '<span class="pill pill-red">' + t('prod.out') + '</span>';
  }
  if (status === 'low') {
    return '<span class="pill pill-amber">' + t('prod.low') + '</span>';
  }
  return '<span class="pill pill-green">' + t('prod.available') + '</span>';
}

function customerPill(active) {
  return active
    ? '<span class="pill pill-green">' + t('pill.active') + '</span>'
    : '<span class="pill pill-amber">' + t('pill.inactive') + '</span>';
}

// One of the six headline cards at the top of the dashboard.
function kpiCard(options) {
  var html = '<article class="kpi ' + (options.accent || '') + '">';
  html += '<div class="kpi-top"><span class="kpi-label">' + options.label + '</span>' +
    '<span class="kpi-icon">' + (options.icon || ICONS.chart) + '</span></div>';
  html += '<div class="kpi-value">' + options.value + (options.unit ? '<span class="unit">' + options.unit + '</span>' : '') + '</div>';
  html += options.delta || '';
  html += '<div class="kpi-foot">' + options.foot + '</div>';
  html += '</article>';
  return html;
}

// Stock advice shared by the Products page and the report.
function urgencyPill(urgency) {
  var classes = {
    critical: 'pill-red',
    high: 'pill-red',
    medium: 'pill-amber',
    ok: 'pill-green',
    idle: 'pill-grey'
  };
  var labels = {
    critical: t('prod.uCritical'),
    high: t('prod.uHigh'),
    medium: t('prod.uMedium'),
    ok: t('prod.uOk'),
    idle: t('prod.uIdle')
  };
  return '<span class="pill ' + classes[urgency] + '">' + labels[urgency] + '</span>';
}

function coverText(cover) {
  if (cover === null) {
    return '-';
  }
  if (cover > 365) {
    return '365+';
  }
  return String(Math.round(cover));
}

function recommendationReason(row) {
  var cover = coverText(row.cover);
  var units = row.soldInWindow;

  if (row.urgency === 'idle') {
    return tFill('prod.rIdle', { stock: row.stock });
  }
  if (row.urgency === 'critical') {
    return tFill('prod.rCritical', { units: units, reorder: row.reorder });
  }
  if (row.urgency === 'high') {
    return tFill('prod.rHigh', { units: units, stock: row.stock, cover: cover, reorder: row.reorder });
  }
  if (row.urgency === 'medium') {
    return tFill('prod.rMedium', { units: units, stock: row.stock, cover: cover, reorder: row.reorder });
  }
  return tFill('prod.rOk', { cover: cover });
}

function pageTitle(key) {
  document.title = t(key);
}
