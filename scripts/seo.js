/**
 * SEO files for the product site. Runs as part of `npm run build`.
 *
 * - Syncs canonical / og:url / og:image / twitter:image in index.html with
 *   package.json "homepage" (change the domain there, nowhere else).
 * - Regenerates the JSON-LD block (Organization, WebSite, SoftwareApplication,
 *   FAQPage) from the page itself, so structured data never drifts from the
 *   visible FAQ / version / contact info.
 * - Writes sitemap.xml and robots.txt.
 */
const fs = require( 'fs' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '..' );
const read = ( f ) => fs.readFileSync( path.join( ROOT, f ), 'utf8' );
const write = ( f, s ) => fs.writeFileSync( path.join( ROOT, f ), s );

const BASE = require( '../package.json' ).homepage.replace( /\/?$/, '/' );
const ORG = {
	'@type': 'Organization',
	'@id': 'https://agilesoft.vn/#organization',
	name: 'AgileSoft',
	url: 'https://agilesoft.vn/',
	logo: 'https://agilesoft.vn/logo.png',
};

const text = ( html ) =>
	html
		.replace( /<[^>]+>/g, '' )
		.replace( /&amp;/g, '&' )
		.replace( /&quot;/g, '"' )
		.replace( /&#39;/g, "'" )
		.replace( /&lt;/g, '<' )
		.replace( /&gt;/g, '>' )
		.replace( /\s+/g, ' ' )
		.trim();

let html = read( 'index.html' );
const js = read( 'assets/js/site.js' );
const site = ( key ) => ( js.match( new RegExp( `\\n\\t${ key }: '([^']*)'` ) ) || [] )[ 1 ] || '';

// 1) Absolute URLs.
html = html
	.replace( /(<link rel="canonical" href=")[^"]*/, `$1${ BASE }` )
	.replace( /(<meta property="og:url" content=")[^"]*/, `$1${ BASE }` )
	.replace( /(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*/g, `$1${ BASE }assets/img/og.jpg` );

// 2) JSON-LD.
const description = text( ( html.match( /<meta name="description" content="([^"]*)"/ ) || [] )[ 1 ] || '' );
const faq = [ ...html.matchAll( /<details[\s\S]*?<\/details>/g ) ].map( ( [ block ] ) => ( {
	'@type': 'Question',
	name: text( block.match( /<summary[\s\S]*?<span>([\s\S]*?)<\/span>/ )[ 1 ] ),
	acceptedAnswer: { '@type': 'Answer', text: text( block.match( /<p[^>]*>([\s\S]*?)<\/p>/ )[ 1 ] ) },
} ) );
const email = site( 'email' );
const phone = site( 'zalo' ).replace( /\D/g, '' ).replace( /^0/, '+84' );
const graph = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			...ORG,
			...( email && { email } ),
			...( phone && { telephone: phone } ),
			...( ( email || phone ) && {
				contactPoint: {
					'@type': 'ContactPoint',
					contactType: 'customer support',
					availableLanguage: [ 'vi' ],
					...( email && { email } ),
					...( phone && { telephone: phone } ),
				},
			} ),
		},
		{
			'@type': 'WebSite',
			'@id': BASE + '#website',
			url: BASE,
			name: 'Quick Landing',
			inLanguage: 'vi',
			publisher: { '@id': ORG[ '@id' ] },
		},
		{
			'@type': 'SoftwareApplication',
			'@id': BASE + '#software',
			name: 'Quick Landing',
			description,
			url: BASE,
			applicationCategory: 'BusinessApplication',
			applicationSubCategory: 'WordPress plugin',
			operatingSystem: 'WordPress',
			softwareRequirements: 'WordPress 6.6+, PHP 7.4+',
			softwareVersion: site( 'version' ),
			downloadUrl: BASE + 'download/quick-landing.zip',
			image: BASE + 'assets/img/logo-icon.png',
			screenshot: BASE + 'assets/img/builder.jpg',
			inLanguage: 'vi',
			license: 'https://www.gnu.org/licenses/gpl-2.0.html',
			author: { '@id': ORG[ '@id' ] },
			publisher: { '@id': ORG[ '@id' ] },
			offers: { '@type': 'Offer', name: 'Starter', price: '0', priceCurrency: 'VND', url: BASE + '#nang-cap' },
		},
		{
			'@type': 'FAQPage',
			'@id': BASE + '#hoi-dap',
			url: BASE,
			inLanguage: 'vi',
			mainEntity: faq,
		},
	],
};
const ld = JSON.stringify( graph, null, '\t' ).replace( /</g, '\\u003c' ).replace( /\n/g, '\n\t' );
html = html.replace(
	/(<!-- seo:jsonld[^>]*-->)[\s\S]*?(<!-- \/seo:jsonld -->)/,
	`$1\n\t<script type="application/ld+json">\n\t${ ld }\n\t</script>\n\t$2`
);
write( 'index.html', html );

// 3) sitemap.xml + robots.txt.
const today = new Date().toISOString().slice( 0, 10 );
write(
	'sitemap.xml',
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n\t<url>\n\t\t<loc>${ BASE }</loc>\n\t\t<lastmod>${ today }</lastmod>\n\t</url>\n</urlset>\n`
);
write( 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ BASE }sitemap.xml\n` );

console.log( `✓ SEO: ${ BASE } · ${ faq.length } FAQ · v${ site( 'version' ) }` );
