/**
 * Centralized Visual Asset Registry for Full 4m20s 《玻璃の空》 MV (V9 Light UI & Multi-Expression VTuber Expansion).
 * NOTE: Anemone uses 100% pure procedural SVG code (NO generated cutout image!).
 */
export const MV_ASSETS = {
  // Audio (Original song.mp3 stays untouched; True Peak <= -1.0 dBTP applied in final FFmpeg mux!)
  song: 'assets/song.mp3',

  // Cover Art & Sky Layers (Batch A)
  coverOriginal: 'assets/ref_song_cover.png',
  coverSkyCrop: 'assets/gen/cover_sky_crop.png',
  skyCoverWide: 'assets/gen/bg_cover_sky_16x9.jpg',
  waterMirrorHorizon: 'assets/gen/bg_water_mirror_horizon.jpg',
  cloudA: 'assets/gen/cloud_a.png',
  cloudB: 'assets/gen/cloud_b.png',
  cloudC: 'assets/gen/cloud_c.png',

  // Painted Worlds & Story CGs
  brightGlassSkyCG: 'assets/gen/scene_bright_glass_sky_cg.jpg',
  pavilionAlabaster: 'assets/gen/scene01_alabaster_sky.jpg',
  cobaltShatterNight: 'assets/gen/scene02_cobalt_shatter.jpg',
  summerSchoolWindow: 'assets/gen/bg_summer_school_window.jpg',
  afterRainRainbow: 'assets/gen/bg_after_rain_rainbow.jpg',
  sunsetGoldenSky: 'assets/gen/bg_sunset_golden_sky.jpg',
  quietClassroomBg: 'assets/gen/bg_quiet_classroom_shadows.jpg',
  closeupEyesHero: 'assets/gen/scene_closeup_eyes_glass.jpg',
  sunsetHeroArt: 'assets/gen/scene_sunset_vermilion_hero.jpg',
  coastalRailway: 'assets/gen/bg_coastal_railway_crossing.jpg',
  rooftopFenceSky: 'assets/gen/bg_rooftop_fence_sky.jpg',
  starryObservatory: 'assets/gen/bg_starry_glass_observatory.jpg',
  rainWindowCG: 'assets/gen/scene_rain_window_cg.jpg',
  dawnHorizonCG: 'assets/gen/scene_dawn_horizon_cg.jpg',
  dawnHorizonSFCG: 'assets/gen/scene_dawn_horizon_sf_cg.jpg', // Yellow Sunflower Dawn CG

  // Character Cutouts — Complete Full-Body / 3/4 / Back Silhouette + V9 Multi-Expression VTuber Sunflower Busts!
  charSerene: 'assets/gen/char_serene_headphone_im.png',
  charReaching: 'assets/gen/char_reaching_wind_im.png',
  charWindowGaze: 'assets/gen/char_window_gaze_im.png',
  charRunningTurn: 'assets/gen/char_running_turn_im.png',
  charFullBody: 'assets/gen/char_fullbody_distant_im.png',
  charBackSilhouette: 'assets/gen/char_back_silhouette_im.png',
  charSunflowerStanding: 'assets/gen/char_sunflower_standing_im.png',
  vtuberSfCalm: 'assets/gen/vtuber_sf_calm_im.png',
  vtuberSfHappy: 'assets/gen/vtuber_sf_happy_im.png',
  vtuberSfWink: 'assets/gen/vtuber_sf_wink_im.png',
  vtuberSfStarry: 'assets/gen/vtuber_sf_starry_im.png',
  refCharacterOriginal: 'assets/ref_character.jpg',

  // V.W.P / Kamitsubaki Studio Dark-Cinema Supporting Cast Bridge Static CGs (ALL 4 unified slender anime style!)
  bridgeRimCG: 'assets/gen/scene_bridge_rim_cg.jpg',
  bridgeKafCG: 'assets/gen/scene_bridge_kaf_cg.jpg',
  bridgeAruCG: 'assets/gen/scene_bridge_aru_cg.jpg',
  bridgeAsuCG: 'assets/gen/scene_bridge_asu_cg.jpg',

  // V11 External Mini-Theater 16:9 Comedy & Victory CGs (`03:40 – 03:53.5`)
  theater1DragonCG: 'assets/gen/theater1_dragon_traffic_cg.jpg',
  theater2CustomPCCG: 'assets/gen/theater2_custom_pc_cg.jpg',
  theater3NeonCatCG: 'assets/gen/theater3_neon_cat_victory_cg.jpg',

  // Blender 5.2.2 LTS Cel-Shaded Freestyle + Bloom + Anime Sky CG 3D Camera Plates
  // V9: Night Airship (`03:15` M25) rebuilt from exact Daytime V8 3D Airship model w/ illuminated conservatory cabin!
  blenderRings3D: 'assets/gen/blender_three_rings_astrolabe.mp4',
  blenderPlane3D: 'assets/gen/blender_paper_plane_flight.mp4',
  blenderAirship3D: 'assets/gen/blender_airship_3d.mp4',
  blenderAirshipNight3D: 'assets/gen/blender_airship_night_3d.mp4',

  // Gemini Omni 1.2 Flash 1080p AI Anime Videos (V9: 26.52% total, ZERO before 01:30, Sunflower SF @ 02:39 M21 & 03:25 M27!)
  omniChorus2OpenT2V: 'assets/gen/omni_v6_chorus2_open_t2v.mp4',
  omniChorus2SoarT2V: 'assets/gen/omni_v6_chorus2_soar_t2v.mp4',
  omniChorus3TwilightT2V: 'assets/gen/omni_v6_chorus3_twilight_t2v.mp4',
  omniChorus3HeroSF: 'assets/gen/omni_v8_chorus3_hero_sf_t2v.mp4',
  omniChorus3RooftopT2V: 'assets/gen/omni_v6_chorus3_rooftop_t2v.mp4',
  omniClimaxCosmosT2V: 'assets/gen/omni_v6_climax_cosmos_t2v.mp4',
  omniStarryAirshipT2V: 'assets/gen/omni_v7_starry_airship_t2v.mp4',
  omniDawnSF: 'assets/gen/omni_v8_dawn_sf_i2v.mp4',
  omniEpilogueSkyI2V: 'assets/gen/omni_v6_epilogue_sky_i2v.mp4',
} as const;

export type MVAssetKey = keyof typeof MV_ASSETS;
