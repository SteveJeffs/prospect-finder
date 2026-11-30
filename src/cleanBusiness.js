function tidy(text) {
    return (text || '').trim().replace(/,$/,'').trim()
}

function getWebsiteStatus(website) {
    if (website === '') return 'none'
    if (website.includes('facebook.com') || website.includes('instagram.com')) return 'social'
    return 'website'
}

function cleanBusiness(element) {
    const tags = element.tags || {}
    const website = tags.website || tags['contact:website'] || ''

    return {
        id: element.id,
        osmType: element.type,
        name: tags.name || 'Unnamed business',
        type: tags.amenity || tags.shop || tags.leisure || 'Unknown',
        street: tidy(tags['addr:street']),
        postcode: tidy(tags['addr:postcode']),
        phone: tags.phone || tags['contact:phone'] || '',
        website: website,
        websiteStatus: getWebsiteStatus(website),
        hours: tags.opening_hours || '',
    }
}

export default cleanBusiness