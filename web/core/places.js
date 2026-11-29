// Approved Safe Rides stops. Safe Rides runs on the Gustavus campus only:
// every pickup and every drop-off is one of these campus stops.
// Stop list from Amelia (Safe Rides driver). Coordinates are estimated from
// OpenStreetMap buildings and roads (Nov 2026). Safe
// Rides should walk each stop and adjust lat/lon before real use.
'use strict';

(() => {
  // Stops are where the van meets riders. They are not geofenced: anyone on
  // campus can request a ride from any stop.
  const stops = [
    { id: 'chapel-circle', name: 'Chapel Circle',                 detail: 'Nobel Drive loop by Christ Chapel', lat: 44.32292, lon: -93.97240 },
    { id: 'three-flags',   name: '3 Flags',                       detail: 'Three Flags Drive',                 lat: 44.32455, lon: -93.96965 },
    { id: 'lund-circle',   name: 'Lund Circle',                   detail: 'Circle at Lund Center',             lat: 44.32500, lon: -93.97150 },
    { id: 'coed',          name: 'Co-ed (Norelius)',              detail: 'Norelius Hall',                     lat: 44.32639, lon: -93.96925 },
    { id: 'plex',          name: 'Plex (North, Sorensen & Gibbs)', detail: 'College Ave curb',                lat: 44.32416, lon: -93.96800 },
    { id: 'uhler',         name: 'Uhler',                         detail: 'Uhler Hall',                        lat: 44.32382, lon: -93.96942 },
    { id: 'rundstrom',     name: 'Rundstrom',                     detail: 'Rundstrom Hall',                    lat: 44.32187, lon: -93.96967 },
    { id: 'chapel-view',   name: 'Chapel View',                   detail: 'Chapel View Townhomes',             lat: 44.33101, lon: -93.97894 },
    { id: 'collegeview',   name: 'College View',                  detail: 'Collegeview Apartments',            lat: 44.32748, lon: -93.97264 },
    { id: 'arbor-view',    name: 'Arbor View',                    detail: 'Arbor View Apartments',             lat: 44.31864, lon: -93.97779 },
    { id: 'ic',            name: 'International Center (IC)',     detail: 'Carlson International Center',      lat: 44.32303, lon: -93.97409 },
    { id: 'southwest',     name: 'Southwest & Prairie View',      detail: 'Between the two halls',             lat: 44.32250, lon: -93.97515 },
    { id: 'sohre-pittman', name: 'Sohre & Pittman',               detail: 'Between the two halls',             lat: 44.31973, lon: -93.97257 },
  ];

  window.SAFE_RIDES_CONFIG = Object.freeze({
    // Geofence: one outline around the whole campus (lat, lon). Anywhere inside
    // counts; off campus the app turns requests off. Built from OpenStreetMap:
    // the college grounds, the Arboretum, Chapel View and Arbor View, merged
    // into a single shape with about 15 m of margin, then simplified.
    // The app also accepts a list of outlines if more areas are ever needed.
    serviceArea: [
      [
        [44.31851, -93.97888], [44.31892, -93.97939], [44.3189, -93.9837], [44.31916, -93.98437],
        [44.31968, -93.98466], [44.32608, -93.98456], [44.32628, -93.98002], [44.32864, -93.9799],
        [44.3296, -93.97852], [44.33009, -93.97879], [44.33022, -93.98016], [44.33188, -93.98001],
        [44.33185, -93.97776], [44.33013, -93.97771], [44.3298, -93.97735], [44.32988, -93.97206],
        [44.32779, -93.97196], [44.32763, -93.97137], [44.32821, -93.96934], [44.32749, -93.96762],
        [44.32619, -93.96827], [44.32518, -93.96756], [44.32451, -93.9663], [44.31863, -93.97136],
        [44.31891, -93.97625], [44.31871, -93.97664], [44.31799, -93.9769], [44.31801, -93.97876],
      ],
    ],

    // Riders per car: a guideline, not a limit. Drivers use sedans, and the
    // back seat fits three; the driver can take more if they fit.
    seats: 3,

    // Same stops for both ends of a ride. Riders choose their pickup; it isn't geofenced.
    pickups: stops,
    dropoffs: stops,

    // Demo spots for testing without walking around campus.
    demoSpots: [
      { label: 'On campus, by Christ Chapel',         lat: 44.32270, lon: -93.97190, accuracy: 10 },
      { label: 'On campus, outside Lund Center',      lat: 44.32470, lon: -93.97240, accuracy: 12 },
      { label: 'Downtown St. Peter (off campus)',     lat: 44.32360, lon: -93.95800, accuracy: 15 },
    ],

    // Service-hour wording only. The prototype never blocks on the clock.
    hoursNote: 'Prototype: hours not enforced. Set real Safe Rides hours here.',
  });
})();
