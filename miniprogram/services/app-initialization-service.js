const { createStorageAdapter } = require('../storage/adapter')
const { createRootStore } = require('../storage/root-store')
const { createCategoryRepository } = require('../repositories/category-repository')
const { createTransactionRepository } = require('../repositories/transaction-repository')
const { createCategoryService } = require('./category-service')
const { createTransactionService } = require('./transaction-service')
const { createBudgetRepository } = require('../repositories/budget-repository')
const { createBudgetService } = require('./budget-service')
const { createAnalyticsService } = require('./analytics-service')
const { createIslandProfileService } = require('./island-profile-service')
const { createIslandStateRepository } = require('../repositories/island-state-repository')
const { createIslandDailyEvolutionService } = require('./island-daily-evolution-service')
const { createReviewRepository } = require('../repositories/review-repository')
const { createReviewMetricsService } = require('./review-metrics-service')
const { createReviewService } = require('./review-service')
const { createReviewCatchUpService } = require('./review-catch-up-service')
const { createReviewExperienceService } = require('./review-experience-service')
const { createReminderRepository } = require('../repositories/reminder-repository')
const { createReminderService } = require('./reminder-service')

function initializeApp(options = {}) {
  const adapter = options.adapter || createStorageAdapter(options.storageApi)
  const rootStore = createRootStore(adapter)
  rootStore.initialize()
  const categoryRepository = createCategoryRepository(rootStore)
  const categoryService = createCategoryService(categoryRepository, rootStore, options.dependencies)
  categoryService.initializeDefaults()
  const transactionRepository = createTransactionRepository(rootStore)
  const transactionService = createTransactionService(transactionRepository, categoryRepository, options.dependencies)
  const budgetRepository = createBudgetRepository(rootStore)
  const budgetService = createBudgetService(budgetRepository, transactionService, categoryRepository, options.dependencies)
  const analyticsService = createAnalyticsService(transactionService, budgetService)
  const islandProfileService = createIslandProfileService(transactionService, budgetService)
  const islandStateRepository = createIslandStateRepository(rootStore)
  const islandDailyEvolutionService = createIslandDailyEvolutionService(islandStateRepository, islandProfileService, options.dependencies || {})
  const reviewRepository=createReviewRepository(rootStore)
  const reviewMetricsService=createReviewMetricsService(transactionService,budgetService)
  const reviewService=createReviewService(reviewRepository,reviewMetricsService,islandStateRepository,options.dependencies||{})
  const reviewCatchUpService=createReviewCatchUpService(reviewRepository,reviewService,transactionService,islandDailyEvolutionService,options.dependencies||{})
  const reviewExperienceService=createReviewExperienceService(reviewService)
  const reminderRepository=createReminderRepository(rootStore)
  const reminderService=createReminderService(reminderRepository,transactionService,options.dependencies||{})
  return {
    adapter,
    rootStore,
    categoryRepository,
    categoryService,
    transactionRepository,
    transactionService,
    budgetRepository,
    budgetService,
    analyticsService,
    islandProfileService,
    islandStateRepository,
    islandDailyEvolutionService,
    reviewRepository,
    reviewMetricsService,
    reviewService,
    reviewCatchUpService,
    reviewExperienceService,
    reminderRepository,
    reminderService
  }
}

module.exports = { initializeApp }
