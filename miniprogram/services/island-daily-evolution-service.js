const { getTodayKey } = require('../utils/date')
const { createId } = require('../utils/id')
const { resolveAtmosphere } = require('./island-atmosphere')
const { resolveIslandScene } = require('./island-scene-resolver')
const { stabilizeDescriptor, detectIslandChange } = require('./island-change-detector')
const { resolveIslandArtwork, isCurrentArtworkSelection } = require('./island-artwork-resolver')

function hash(value) { let result = 2166136261; const text = JSON.stringify(value); for (let i=0;i<text.length;i+=1) { result ^= text.charCodeAt(i); result = Math.imul(result,16777619) } return (result>>>0).toString(36) }
function millisecondsToNextMidnight(now) { return new Date(now.getFullYear(), now.getMonth(), now.getDate()+1, 0, 0, 0, 30).getTime() - now.getTime() }

function createIslandDailyEvolutionService(repository, profileService, dependencies = {}) {
  const clock = dependencies.clock || (() => new Date()), setTimer = dependencies.setTimeout || setTimeout, clearTimer = dependencies.clearTimeout || clearTimeout
  let timer = null
  const listeners = new Set()
  function candidate(now) { return profileService.getCandidate(now) }
  function refreshDailyState(now = clock()) {
    const current = repository.get(), next = candidate(now), identity = repository.getIdentitySeed() || createId('island')
    const descriptor = stabilizeDescriptor(next.visual, next.profile, current && current.appliedDescriptor)
    const appliedDescriptor=current&&current.appliedDescriptor?current.appliedDescriptor:descriptor, date=getTodayKey(now)
    const artworkSelection=current&&current.artworkSelection?current.artworkSelection:resolveIslandArtwork({ date, formationStage: appliedDescriptor.stage },appliedDescriptor)
    const scene=resolveIslandScene(appliedDescriptor), changeLevel=detectIslandChange(appliedDescriptor,descriptor)
    const state = { date, formationStage: appliedDescriptor.stage, traitBands: appliedDescriptor.traitBands, visualDescriptorVersion: appliedDescriptor.version, appliedDescriptor, candidateDescriptor:descriptor, candidateFormationStage:descriptor.stage, candidateArtworkSelection:resolveIslandArtwork({date,formationStage:descriptor.stage},descriptor), artworkSelection, sceneSeed: hash(`${identity}|${date}|${appliedDescriptor.version}`), sceneDefinitionHash: hash({ stage:scene.stage, artwork:artworkSelection.artworkId, assets:scene.resolvedAssets.map(item=>item.id) }), generatedAt: now.toISOString(), changeLevel }
    repository.save(state, identity); listeners.forEach(listener => listener(state)); return state
  }
  function applyThreeDayBoundary(at = clock()) {
    const current=repository.get(); if(!current)return refreshDailyState(at)
    const next=candidate(at), descriptor=stabilizeDescriptor(next.visual,next.profile,current.appliedDescriptor)
    const selection=resolveIslandArtwork({formationStage:descriptor.stage},descriptor), changeLevel=detectIslandChange(current.appliedDescriptor,descriptor)
    const eligible=changeLevel!=='NONE'||selection.artworkId!==current.artworkSelection.artworkId
    if(!eligible)return current
    const scene=resolveIslandScene(descriptor), state={...current,formationStage:descriptor.stage,traitBands:descriptor.traitBands,appliedDescriptor:descriptor,candidateDescriptor:descriptor,candidateFormationStage:descriptor.stage,artworkSelection:selection,candidateArtworkSelection:selection,sceneDefinitionHash:hash({stage:scene.stage,artwork:selection.artworkId,assets:scene.resolvedAssets.map(item=>item.id)}),generatedAt:clock().toISOString(),changeLevel}
    repository.save(state,repository.getIdentitySeed());listeners.forEach(listener=>listener(state));return state
  }
  function needsDailyRefresh(now = clock()) { const state = repository.get(); return !state || state.date !== getTodayKey(now) }
  function ensureCurrent(now = clock()) {
    if (needsDailyRefresh(now)) refreshDailyState(now)
    let state = repository.get()
    const next = candidate(now), appliedScene = resolveIslandScene(state.appliedDescriptor)
    let artworkSelection=state.artworkSelection
    // Repair unavailable selections persisted by builds from before formal art shipped.
    // A valid Applied Artwork remains untouched, preserving same-day stability.
    if(!isCurrentArtworkSelection(artworkSelection)) {
      artworkSelection=resolveIslandArtwork(state,state.appliedDescriptor)
      state={...state,artworkSelection,sceneDefinitionHash:hash({stage:appliedScene.stage,artwork:artworkSelection.artworkId,assets:appliedScene.resolvedAssets.map(item=>item.id)})}
      repository.save(state,repository.getIdentitySeed())
    }
    return { ...next, candidateDescriptor: next.visual, visual: state.appliedDescriptor, artworkSelection, scene: appliedScene, preview: resolveIslandScene(state.appliedDescriptor, { mode:'preview' }), dailyState: state, atmosphere: resolveAtmosphere(now), needsRefresh: false }
  }
  function scheduleMidnightRefresh() { if (timer) clearTimer(timer); const scheduledDay = getTodayKey(clock()); timer = setTimer(() => { timer = null; const now = clock(); if (getTodayKey(now) !== scheduledDay) refreshDailyState(now); scheduleMidnightRefresh() }, millisecondsToNextMidnight(clock())); return timer }
  function cancelMidnightRefresh() { if (timer) clearTimer(timer); timer = null }
  function handleAppShow() { const refreshed = needsDailyRefresh(clock()); if (refreshed) refreshDailyState(clock()); scheduleMidnightRefresh(); return refreshed }
  function handleAppHide() { cancelMidnightRefresh() }
  function subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) }
  return { resolveCurrentIslandDay: () => getTodayKey(clock()), needsDailyRefresh, refreshDailyState, applyThreeDayBoundary, ensureCurrent, scheduleMidnightRefresh, cancelMidnightRefresh, handleAppShow, handleAppHide, subscribe }
}
module.exports = { createIslandDailyEvolutionService, hash, millisecondsToNextMidnight }
