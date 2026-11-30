/**
 * Quick Landing – product site.
 *
 * ▼ Everything you may need to edit is in SITE. Empty values hide the matching
 *   contact channel / newsletter form, so the page never shows placeholder data.
 */
const SITE = {
	version: '0.1.0',
	size: '153 KB',
	sha256: 'a4a9c3399e2793e9b0498e652125acc11b39ab1bf03ace28bac76e825633dae9',
	// Public repository that hosts this site + the release zips.
	repo: 'https://github.com/tuan2099/quick-landing-plugin',
	email: '', // ví dụ: 'hotro@tenmien.vn'
	zalo: '', // số điện thoại Zalo, ví dụ: '0901234567'
	// Google Apps Script web-app URL that appends newsletter sign-ups to a Sheet (see README).
	newsletterUrl: '',
};

( function () {
	const $ = ( s, root = document ) => root.querySelector( s );
	const $$ = ( s, root = document ) => Array.from( root.querySelectorAll( s ) );

	/* ---------- Version, download & repo links ---------- */
	$$( '[data-version]' ).forEach( ( el ) => ( el.textContent = SITE.version ) );
	$$( '[data-size]' ).forEach( ( el ) => ( el.textContent = SITE.size ) );
	$$( '[data-sha-wrap]' ).forEach( ( wrap ) => {
		if ( SITE.sha256 ) {
			$( '[data-sha]', wrap ).textContent = SITE.sha256;
		} else {
			wrap.remove();
		}
	} );
	$$( 'a[data-download]' ).forEach( ( a ) => ( a.href = SITE.repo + '/releases/latest/download/quick-landing.zip' ) );
	$$( 'a[data-releases]' ).forEach( ( a ) => ( a.href = SITE.repo + '/releases' ) );
	$$( 'a[data-repo]' ).forEach( ( a ) => ( a.href = SITE.repo ) );
	$$( '[data-year]' ).forEach( ( el ) => ( el.textContent = new Date().getFullYear() ) );

	/* ---------- Contact channels (hidden unless configured) ---------- */
	const channels = {
		issues: SITE.repo ? [ SITE.repo + '/issues', '' ] : null,
		email: SITE.email ? [ 'mailto:' + SITE.email, SITE.email ] : null,
		zalo: SITE.zalo ? [ 'https://zalo.me/' + SITE.zalo.replace( /\D/g, '' ), SITE.zalo ] : null,
	};
	$$( '[data-channel]' ).forEach( ( card ) => {
		const c = channels[ card.dataset.channel ];
		card.hidden = ! c;
		if ( ! c ) {
			return;
		}
		$( '[data-channel-link]', card ).href = c[ 0 ];
		const label = $( '[data-channel-label]', card );
		if ( label ) {
			label.textContent = c[ 1 ];
		}
	} );

	/* ---------- Mobile menu ---------- */
	const toggle = $( '[data-nav-toggle]' );
	const menu = $( '#mobile-menu' );
	const setMenu = ( open ) => {
		menu.classList.toggle( 'hidden', ! open );
		toggle.setAttribute( 'aria-expanded', String( open ) );
		toggle.setAttribute( 'aria-label', open ? 'Đóng menu' : 'Mở menu' );
		$( '.icon', toggle ).textContent = open ? 'close' : 'menu';
	};
	toggle.addEventListener( 'click', () => setMenu( menu.classList.contains( 'hidden' ) ) );
	$$( 'a', menu ).forEach( ( a ) => a.addEventListener( 'click', () => setMenu( false ) ) );

	/* ---------- Screenshot tabs ---------- */
	const shot = $( '#shot' );
	const caption = $( '#shot-caption' );
	const urlBar = $( '[data-url-bar]' );
	const tabs = $$( '[data-tabs] [role="tab"]' );
	function select( tab ) {
		tabs.forEach( ( t ) => t.setAttribute( 'aria-selected', String( t === tab ) ) );
		shot.style.opacity = '.3';
		caption.style.opacity = '0';
		const img = new Image();
		img.onload = () => {
			shot.src = img.src;
			shot.alt = tab.dataset.caption;
			shot.style.opacity = '1';
			caption.textContent = tab.dataset.caption;
			caption.style.opacity = '1';
			urlBar.textContent = tab.dataset.url;
		};
		img.src = 'assets/img/' + tab.dataset.shot + '.jpg';
	}
	tabs.forEach( ( tab, i ) => {
		tab.addEventListener( 'click', () => select( tab ) );
		tab.addEventListener( 'keydown', ( e ) => {
			if ( e.key === 'ArrowRight' || e.key === 'ArrowLeft' ) {
				const next = tabs[ ( i + ( e.key === 'ArrowRight' ? 1 : -1 ) + tabs.length ) % tabs.length ];
				next.focus();
				select( next );
			}
		} );
	} );

	/* ---------- Lightbox ---------- */
	const box = $( '[data-lightbox]' );
	const boxImg = $( 'img', box );
	let opener = null;
	function openBox( src, alt ) {
		opener = document.activeElement;
		boxImg.src = src;
		boxImg.alt = alt || '';
		box.hidden = false;
		document.documentElement.style.overflow = 'hidden';
		$( '[data-lightbox-close]' ).focus();
	}
	function closeBox() {
		box.hidden = true;
		document.documentElement.style.overflow = '';
		if ( opener ) {
			opener.focus();
		}
	}
	$$( '[data-zoom]' ).forEach( ( b ) => b.addEventListener( 'click', () => openBox( b.dataset.zoom, $( 'img', b ).alt ) ) );
	$( '[data-zoom-shot]' ).addEventListener( 'click', () => openBox( shot.src, shot.alt ) );
	box.addEventListener( 'click', ( e ) => {
		if ( e.target === box || e.target.closest( '[data-lightbox-close]' ) ) {
			closeBox();
		}
	} );
	document.addEventListener( 'keydown', ( e ) => {
		if ( e.key === 'Escape' && ! box.hidden ) {
			closeBox();
		}
	} );

	/* ---------- Newsletter (Google Sheets via Apps Script) ---------- */
	const wrap = $( '[data-newsletter]' );
	if ( ! SITE.newsletterUrl ) {
		return;
	}
	wrap.hidden = false;
	const form = $( 'form', wrap );
	const msg = $( '[data-form-msg]', form );
	const loadedAt = Date.now();
	const say = ( text, ok ) => {
		msg.textContent = text;
		msg.className = 'text-body-md font-semibold min-h-[1.4em] ' + ( ok ? 'text-emerald-700' : 'text-error' );
	};
	form.addEventListener( 'submit', ( e ) => {
		e.preventDefault();
		const email = form.email.value.trim();
		const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test( email );
		form.email.setAttribute( 'aria-invalid', String( ! okEmail ) );
		if ( ! okEmail ) {
			say( 'Email chưa đúng.', false );
			form.email.focus();
			return;
		}
		if ( ! form.consent.checked ) {
			say( 'Vui lòng tick đồng ý nhận email.', false );
			return;
		}
		if ( form.website.value || Date.now() - loadedAt < 1500 ) {
			say( 'Cảm ơn bạn!', true );
			return; // Bot.
		}
		const btn = $( 'button', form );
		btn.disabled = true;
		// Apps Script does not send CORS headers: "no-cors" + text/plain body (simple request).
		fetch( SITE.newsletterUrl, {
			method: 'POST',
			mode: 'no-cors',
			headers: { 'Content-Type': 'text/plain;charset=utf-8' },
			body: JSON.stringify( {
				name: form.name.value.trim(),
				email,
				consent: 'Đồng ý nhận email từ Quick Landing',
				source: location.href,
				at: new Date().toISOString(),
			} ),
		} )
			.then( () => {
				form.reset();
				say( '🎉 Đăng ký thành công! Bạn sẽ nhận tin khi có bản mới.', true );
			} )
			.catch( () => say( 'Có lỗi mạng, vui lòng thử lại.', false ) )
			.finally( () => ( btn.disabled = false ) );
	} );
} )();
