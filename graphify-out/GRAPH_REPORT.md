# Graph Report - logitrace  (2026-04-25)

## Corpus Check
- 107 files · ~23,219 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 316 nodes · 271 edges · 9 communities detected
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 35|Community 35]]

## God Nodes (most connected - your core abstractions)
1. `round()` - 10 edges
2. `CircuitBreaker` - 7 edges
3. `computeBenchmark()` - 6 edges
4. `apiFetch()` - 6 edges
5. `executeStandardQuery()` - 5 edges
6. `executeOptimizedPipeline()` - 5 edges
7. `GET()` - 5 edges
8. `getPerformanceComparison()` - 5 edges
9. `getLiveShipments()` - 5 edges
10. `redisGet()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `getPerformanceComparisonHandler()` --calls--> `getPerformanceComparison()`  [INFERRED]
  Backend\src\controllers\performance.controller.ts → frontend\lib\api-client.ts
- `comparePerformance()` --calls--> `getPerformanceComparison()`  [INFERRED]
  Backend\src\controllers\performanceController.ts → frontend\lib\api-client.ts
- `redisGet()` --calls--> `readRedisCache()`  [INFERRED]
  Backend\src\lib\redis.ts → Backend\src\services\performanceService.ts
- `round()` --calls--> `buildSimulationResponse()`  [INFERRED]
  Backend\src\services\performanceService.ts → frontend\components\dashboard\performance-lab.tsx
- `round()` --calls--> `generateAPIResponseData()`  [INFERRED]
  Backend\src\services\performanceService.ts → frontend\lib\mockData.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.1
Nodes (15): loadMetrics(), apiFetch(), getCircuitState(), getLiveShipments(), getPerformanceComparison(), getPerformanceHistory(), isCircuitOpen(), loadShipments() (+7 more)

### Community 1 - "Community 1"
Cohesion: 0.26
Nodes (12): maybePersistBenchmark(), generateAPIResponseData(), computeBenchmark(), executeOptimizedPipeline(), executeStandardQuery(), finOpsMetadata(), getPerformanceComparison(), readRedisCache() (+4 more)

### Community 2 - "Community 2"
Cohesion: 0.27
Nodes (2): CircuitBreaker, CircuitOpenError

### Community 5 - "Community 5"
Cohesion: 0.22
Nodes (2): SidebarMenuButton(), useSidebar()

### Community 6 - "Community 6"
Cohesion: 0.28
Nodes (5): writeRedisCache(), getRedis(), redisGet(), redisSetex(), GET()

### Community 8 - "Community 8"
Cohesion: 0.36
Nodes (6): startServer(), generateShipment(), randomFrom(), randomInt(), randomTrackingNumber(), seedSimulationShipments()

### Community 9 - "Community 9"
Cohesion: 0.57
Nodes (6): addToRemoveQueue(), dispatch(), genId(), reducer(), toast(), useToast()

### Community 14 - "Community 14"
Cohesion: 0.5
Nodes (2): CarouselNext(), useCarousel()

### Community 35 - "Community 35"
Cohesion: 0.67
Nodes (1): useIsMobile()

## Knowledge Gaps
- **Thin community `Community 2`** (10 nodes): `circuitBreaker.ts`, `CircuitBreaker`, `.constructor()`, `.execute()`, `.getState()`, `.recordFailure()`, `.recordSuccess()`, `.transitionOpen()`, `CircuitOpenError`, `.constructor()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 5`** (10 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `SidebarSeparator()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 14`** (5 nodes): `Carousel()`, `CarouselNext()`, `cn()`, `useCarousel()`, `carousel.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (3 nodes): `use-mobile.tsx`, `use-mobile.ts`, `useIsMobile()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `round()` connect `Community 1` to `Community 0`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 6` to `Community 0`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `round()` (e.g. with `maybePersistBenchmark()` and `buildSimulationResponse()`) actually correct?**
  _`round()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._