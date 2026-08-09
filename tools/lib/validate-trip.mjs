function issue(code, path, message) {
  return { code, path, message };
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasValidLocation(location) {
  return isObject(location)
    && typeof location.latitude === 'number'
    && location.latitude >= -90
    && location.latitude <= 90
    && typeof location.longitude === 'number'
    && location.longitude >= -180
    && location.longitude <= 180;
}

export function validateTrip(value) {
  const issues = [];
  if (!isObject(value)) {
    return [issue('PACKAGE_INVALID', '$', 'Trip package must be an object.')];
  }

  const manifest = isObject(value.manifest) ? value.manifest : {};
  const days = Array.isArray(value.days) ? value.days : [];
  const nodes = isObject(value.nodes) ? value.nodes : {};

  if (manifest.schemaVersion !== '1.0.0') {
    issues.push(issue('SCHEMA_VERSION_REQUIRED', 'manifest.schemaVersion', 'schemaVersion must be 1.0.0.'));
  }

  const declaredNodeIds = Array.isArray(manifest.nodeIds) ? manifest.nodeIds : [];
  for (const nodeId of declaredNodeIds) {
    if (!nodes[nodeId]) {
      issues.push(issue('NODE_REFERENCE_INVALID', `manifest.nodeIds.${nodeId}`, 'Declared node does not exist.'));
    }
  }

  for (const [nodeId, nodeValue] of Object.entries(nodes)) {
    if (!isObject(nodeValue)) {
      issues.push(issue('NODE_INVALID', `nodes.${nodeId}`, 'Node must be an object.'));
      continue;
    }
    const node = nodeValue;
    if (['food', 'attraction', 'activity'].includes(node.kind) && !isObject(node.operationalSchedule)) {
      issues.push(issue('NODE_HOURS_REQUIRED', `nodes.${nodeId}.operationalSchedule`, 'Operating-hours state is required.'));
    }
    if (!Array.isArray(node.sourceRefs) || node.sourceRefs.length === 0 || !node.verifiedAt) {
      issues.push(issue('NODE_SOURCE_REQUIRED', `nodes.${nodeId}.sourceRefs`, 'Operational facts require sources and verifiedAt.'));
    }
    if (node.location && !hasValidLocation(node.location)) {
      issues.push(issue('NODE_LOCATION_INVALID', `nodes.${nodeId}.location`, 'Node coordinates are invalid.'));
    }

    const heroes = Array.isArray(node.heroMedia)
      ? node.heroMedia.filter((media) => isObject(media) && media.role === 'hero')
      : [];
    if ((node.kind !== 'transport' && heroes.length < 1) || heroes.length > 3) {
      issues.push(issue('MEDIA_HERO_COUNT_INVALID', `nodes.${nodeId}.heroMedia`, 'Nodes need one to three hero photos.'));
    }
    for (const [mediaIndex, mediaValue] of (Array.isArray(node.heroMedia) ? node.heroMedia : []).entries()) {
      if (!isObject(mediaValue)) continue;
      if (mediaValue.aiGenerated !== false) {
        issues.push(issue('MEDIA_AI_FORBIDDEN', `nodes.${nodeId}.heroMedia.${mediaIndex}.aiGenerated`, 'AI media is forbidden.'));
      }
      if (mediaValue.hasWatermark !== false) {
        issues.push(issue('MEDIA_WATERMARK_FORBIDDEN', `nodes.${nodeId}.heroMedia.${mediaIndex}.hasWatermark`, 'Watermarked media is forbidden.'));
      }
      if (!mediaValue.sourceUrl || !mediaValue.alt) {
        issues.push(issue('MEDIA_SOURCE_REQUIRED', `nodes.${nodeId}.heroMedia.${mediaIndex}`, 'Media needs a source and alt text.'));
      }
    }
  }

  for (const [dayIndex, dayValue] of days.entries()) {
    if (!isObject(dayValue)) continue;
    const dayPath = `days.${dayValue.id ?? dayIndex}`;
    const walking = isObject(dayValue.walking) ? dayValue.walking : {};
    if (!(walking.distanceKm >= 0)
      || !(walking.estimatedSteps > 0)
      || !(walking.longestOutdoorSegmentMinutes >= 0 && walking.longestOutdoorSegmentMinutes <= 30)) {
      issues.push(issue('DAY_WALKING_INVALID', `${dayPath}.walking`, 'Walking metrics must be non-negative and outdoor segments at most 30 minutes.'));
    }

    const variants = isObject(dayValue.variants) ? dayValue.variants : {};
    for (const [variantId, variantValue] of Object.entries(variants)) {
      if (!isObject(variantValue)) continue;
      if (variantValue.extends && !variants[variantValue.extends]) {
        issues.push(issue('WEATHER_VARIANT_REFERENCE_INVALID', `${dayPath}.variants.${variantId}.extends`, 'Variant base does not exist.'));
      }
      const timeline = Array.isArray(variantValue.timeline) ? variantValue.timeline : [];
      for (const [entryIndex, entryValue] of timeline.entries()) {
        if (isObject(entryValue) && entryValue.nodeId && !nodes[entryValue.nodeId]) {
          issues.push(issue('NODE_REFERENCE_INVALID', `${dayPath}.variants.${variantId}.timeline.${entryIndex}.nodeId`, 'Timeline node does not exist.'));
        }
      }
      const route = isObject(variantValue.route) ? variantValue.route : {};
      const routeNodeIds = [
        ...(Array.isArray(route.stops) ? route.stops : []),
        ...(Array.isArray(route.segments)
          ? route.segments.flatMap((segment) => isObject(segment) ? [segment.fromNodeId, segment.toNodeId] : [])
          : []),
      ];
      if (routeNodeIds.some((nodeId) => !nodeId || !nodes[nodeId])
        || (Array.isArray(route.segments) && route.segments.some((segment) => isObject(segment) && !(segment.straightLineKm >= 0)))) {
        issues.push(issue('ROUTE_POINT_INVALID', `${dayPath}.variants.${variantId}.route`, 'Route references an invalid point or distance.'));
      }
    }
  }

  return issues;
}
