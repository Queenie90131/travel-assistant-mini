export const tripPackage = {
  "manifest": {
    "schemaVersion": "1.0.0",
    "tripId": "mock-trip",
    "revision": 1,
    "title": "东京海风试运行程",
    "timezone": "Asia/Tokyo",
    "startDate": "2026-08-18",
    "endDate": "2026-08-19",
    "defaultCity": {
      "id": "tokyo",
      "name": "东京",
      "city": "Tokyo",
      "address": "Tokyo, Japan",
      "latitude": 35.6762,
      "longitude": 139.6503
    },
    "welcomeCopy": "这位神仙级好友已经把路线替你捋顺了，放心出发。",
    "weatherPolicy": {
      "heatThresholdC": 33,
      "rainConditions": [
        "rain",
        "heavy-rain"
      ]
    },
    "dayIds": [
      "d1",
      "d2"
    ],
    "nodeIds": [
      "hotel",
      "breakfast",
      "metro",
      "garden",
      "boat"
    ],
    "themeId": "wireframe",
    "contentVerifiedAt": "2026-08-06"
  },
  "days": [
    {
      "id": "d1",
      "date": "2026-08-18",
      "title": "花园与海风",
      "highlights": [
        "城市绿洲",
        "水上交通",
        "轻松摄影"
      ],
      "reminders": [
        "午后注意补水",
        "水上交通提前确认班次"
      ],
      "walking": {
        "distanceKm": 5.8,
        "estimatedSteps": 8200,
        "longestOutdoorSegmentMinutes": 25
      },
      "variants": {
        "main": {
          "id": "main",
          "timeline": [
            {
              "id": "t1",
              "nodeId": "hotel",
              "startsAt": "12:30"
            },
            {
              "id": "t2",
              "nodeId": "breakfast",
              "startsAt": "13:00"
            },
            {
              "id": "t3",
              "nodeId": "metro",
              "startsAt": "14:00"
            },
            {
              "id": "t4",
              "nodeId": "garden",
              "startsAt": "14:30"
            },
            {
              "id": "t5",
              "nodeId": "boat",
              "startsAt": "16:00"
            }
          ],
          "route": {
            "stops": [
              "hotel",
              "breakfast",
              "metro",
              "garden",
              "boat"
            ],
            "segments": [
              {
                "id": "s1",
                "fromNodeId": "hotel",
                "toNodeId": "breakfast",
                "mode": "walk",
                "straightLineKm": 0.4,
                "practicalMinutes": {
                  "min": 8,
                  "max": 10
                },
                "color": "coral"
              },
              {
                "id": "s2",
                "fromNodeId": "breakfast",
                "toNodeId": "metro",
                "mode": "metro",
                "straightLineKm": 5.2,
                "practicalMinutes": {
                  "min": 25,
                  "max": 30
                },
                "color": "teal"
              },
              {
                "id": "s3",
                "fromNodeId": "metro",
                "toNodeId": "garden",
                "mode": "walk",
                "straightLineKm": 0.5,
                "practicalMinutes": {
                  "min": 10,
                  "max": 12
                },
                "color": "sun"
              },
              {
                "id": "s4",
                "fromNodeId": "garden",
                "toNodeId": "boat",
                "mode": "boat",
                "straightLineKm": 2.8,
                "practicalMinutes": {
                  "min": 20,
                  "max": 25
                },
                "color": "teal"
              }
            ]
          }
        },
        "heat": {
          "id": "heat",
          "extends": "main",
          "timeline": [],
          "route": {
            "stops": [],
            "segments": []
          },
          "replacedEntryIds": []
        },
        "rain": {
          "id": "rain",
          "extends": "main",
          "timeline": [],
          "route": {
            "stops": [],
            "segments": []
          },
          "replacedEntryIds": []
        }
      }
    },
    {
      "id": "d2",
      "date": "2026-08-19",
      "title": "慢走旧街区",
      "highlights": [
        "社区散步",
        "本地咖啡"
      ],
      "reminders": [
        "户外单段控制在30分钟内"
      ],
      "walking": {
        "distanceKm": 4.2,
        "estimatedSteps": 6100,
        "longestOutdoorSegmentMinutes": 20
      },
      "variants": {
        "main": {
          "id": "main",
          "timeline": [
            {
              "id": "t6",
              "nodeId": "hotel",
              "startsAt": "12:30"
            },
            {
              "id": "t7",
              "nodeId": "garden",
              "startsAt": "14:00"
            }
          ],
          "route": {
            "stops": [
              "hotel",
              "garden"
            ],
            "segments": [
              {
                "id": "s5",
                "fromNodeId": "hotel",
                "toNodeId": "garden",
                "mode": "metro",
                "straightLineKm": 6.1,
                "practicalMinutes": {
                  "min": 30,
                  "max": 35
                },
                "color": "coral"
              }
            ]
          }
        }
      }
    }
  ],
  "nodes": {
    "hotel": {
      "id": "hotel",
      "kind": "accommodation",
      "title": "示例酒店",
      "location": {
        "id": "hotel-location",
        "name": "示例酒店",
        "city": "Tokyo",
        "address": "6-10-3 Roppongi, Tokyo",
        "latitude": 35.6605,
        "longitude": 139.7292
      },
      "heroMedia": [
        {
          "id": "hotel-hero",
          "type": "photo",
          "role": "hero",
          "localPath": "/assets/mock/hotel.jpg",
          "sourceUrl": "https://example.com/hotel",
          "aiGenerated": false,
          "hasWatermark": false,
          "width": 1200,
          "height": 800,
          "alt": "酒店外观",
          "checksum": "mock-hotel"
        }
      ],
      "summary": [
        {
          "type": "paragraph",
          "text": "每天从这里出发，也从这里收尾。"
        }
      ],
      "sourceRefs": [
        {
          "id": "hotel-source",
          "url": "https://example.com/hotel",
          "publisher": "Example Hotel",
          "sourceType": "official",
          "checkedAt": "2026-08-06"
        }
      ],
      "verifiedAt": "2026-08-06",
      "checkInAt": "15:00",
      "checkOutAt": "12:00"
    },
    "breakfast": {
      "id": "breakfast",
      "kind": "food",
      "title": "示例寿司午餐",
      "location": {
        "id": "food-location",
        "name": "示例寿司午餐",
        "city": "Tokyo",
        "address": "Asakusa, Tokyo",
        "latitude": 35.7148,
        "longitude": 139.7967
      },
      "heroMedia": [
        {
          "id": "food-hero",
          "type": "photo",
          "role": "hero",
          "localPath": "/assets/mock/food.jpg",
          "sourceUrl": "https://example.com/food",
          "aiGenerated": false,
          "hasWatermark": false,
          "width": 1200,
          "height": 800,
          "alt": "寿司午餐",
          "checksum": "mock-food"
        }
      ],
      "summary": [
        {
          "type": "paragraph",
          "text": "先吃饱，再开始下午路线。"
        }
      ],
      "sourceRefs": [
        {
          "id": "food-source",
          "url": "https://example.com/food",
          "publisher": "Example Food",
          "sourceType": "official",
          "checkedAt": "2026-08-06"
        }
      ],
      "verifiedAt": "2026-08-06",
      "operationalSchedule": {
        "status": "known",
        "timezone": "Asia/Tokyo",
        "weekly": [
          {
            "weekdays": [
              1,
              2,
              3,
              4,
              5,
              6,
              7
            ],
            "opensAt": "11:30",
            "closesAt": "21:00"
          }
        ],
        "verifiedAt": "2026-08-06",
        "sourceRefId": "food-source"
      },
      "reservation": {
        "required": false,
        "walkIn": "limited"
      },
      "signatureItems": [
        "厨师推荐握寿司"
      ],
      "budgetYen": {
        "min": 2500,
        "max": 5000
      },
      "visaAccepted": "yes"
    },
    "metro": {
      "id": "metro",
      "kind": "transport",
      "title": "示例地铁换乘",
      "location": {
        "id": "metro-location",
        "name": "示例地铁站",
        "city": "Tokyo",
        "address": "Tokyo, Japan",
        "latitude": 35.6812,
        "longitude": 139.7671
      },
      "heroMedia": [
        {
          "id": "transport-hero",
          "type": "photo",
          "role": "hero",
          "localPath": "/assets/mock/transport.jpg",
          "sourceUrl": "https://example.com/transport",
          "aiGenerated": false,
          "hasWatermark": false,
          "width": 1200,
          "height": 800,
          "alt": "地铁站入口",
          "checksum": "mock-transport"
        }
      ],
      "summary": [
        {
          "type": "paragraph",
          "text": "认准线路颜色和车站双语名。"
        }
      ],
      "sourceRefs": [
        {
          "id": "transport-source",
          "url": "https://example.com/transport",
          "publisher": "Example Railway",
          "sourceType": "official",
          "checkedAt": "2026-08-06"
        }
      ],
      "verifiedAt": "2026-08-06",
      "boardingPoint": {
        "id": "board",
        "name": "出发站",
        "city": "Tokyo",
        "address": "Tokyo, Japan",
        "latitude": 35.6812,
        "longitude": 139.7671
      },
      "alightingPoint": {
        "id": "alight",
        "name": "到达站",
        "city": "Tokyo",
        "address": "Tokyo, Japan",
        "latitude": 35.6654,
        "longitude": 139.7707
      },
      "fallbackText": "错过一班不用跑，等下一班。"
    },
    "garden": {
      "id": "garden",
      "kind": "attraction",
      "title": "示例庭园",
      "location": {
        "id": "garden-location",
        "name": "示例庭园",
        "city": "Tokyo",
        "address": "Chuo, Tokyo",
        "latitude": 35.6597,
        "longitude": 139.7634
      },
      "heroMedia": [
        {
          "id": "attraction-hero",
          "type": "photo",
          "role": "hero",
          "localPath": "/assets/mock/attraction.jpg",
          "sourceUrl": "https://example.com/garden",
          "aiGenerated": false,
          "hasWatermark": false,
          "width": 1200,
          "height": 800,
          "alt": "庭园与水面",
          "checksum": "mock-attraction"
        }
      ],
      "summary": [
        {
          "type": "paragraph",
          "text": "在城市中心慢慢看树影和水面。"
        }
      ],
      "sourceRefs": [
        {
          "id": "garden-source",
          "url": "https://example.com/garden",
          "publisher": "Example Garden",
          "sourceType": "official",
          "checkedAt": "2026-08-06"
        }
      ],
      "verifiedAt": "2026-08-06",
      "operationalSchedule": {
        "status": "known",
        "timezone": "Asia/Tokyo",
        "weekly": [
          {
            "weekdays": [
              1,
              2,
              3,
              4,
              5,
              6,
              7
            ],
            "opensAt": "09:00",
            "closesAt": "17:00",
            "lastEntryAt": "16:30"
          }
        ],
        "verifiedAt": "2026-08-06",
        "sourceRefId": "garden-source"
      },
      "admission": {
        "required": true,
        "priceYen": 300,
        "advanceBooking": "not-needed"
      },
      "suggestedDurationMinutes": 60
    },
    "boat": {
      "id": "boat",
      "kind": "activity",
      "title": "示例水上巴士",
      "location": {
        "id": "boat-location",
        "name": "示例码头",
        "city": "Tokyo",
        "address": "Tokyo Bay, Tokyo",
        "latitude": 35.6298,
        "longitude": 139.7753
      },
      "heroMedia": [
        {
          "id": "activity-hero",
          "type": "photo",
          "role": "hero",
          "localPath": "/assets/mock/activity.jpg",
          "sourceUrl": "https://example.com/boat",
          "aiGenerated": false,
          "hasWatermark": false,
          "width": 1200,
          "height": 800,
          "alt": "水上巴士与东京湾",
          "checksum": "mock-activity"
        }
      ],
      "summary": [
        {
          "type": "paragraph",
          "text": "把通勤变成一段吹海风的体验。"
        }
      ],
      "sourceRefs": [
        {
          "id": "boat-source",
          "url": "https://example.com/boat",
          "publisher": "Example Cruise",
          "sourceType": "official",
          "checkedAt": "2026-08-06"
        }
      ],
      "verifiedAt": "2026-08-06",
      "operationalSchedule": {
        "status": "unknown",
        "reason": "临时班次需当周复核",
        "checkedAt": "2026-08-06",
        "sourceRefId": "boat-source"
      },
      "booking": "recommended",
      "weatherDependency": "强风或雷雨可能停航"
    }
  }
} as const;
