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
	// Google Apps Script web-app URL that appends newsletter sign-ups to a Sheet.
	newsletterUrl: '',
};

( function () {
	const $ = ( s, root = document ) => root.querySelector( s );
	const $$ = ( s, root = document ) => Array.from( root.querySelectorAll( s ) );

	/* ---------- Version / download links ---------- */
	const download = SITE.repo + '/releases/latest/download/quick-landing.zip';
	$$( '[data-version]' ).forEach( ( el ) => ( el.textContent = SITE.version ) );
	$$( '[data-size]' ).forEach( ( el ) => ( el.textContent = SITE.size ) );
	$$( '[data-sha-wrap]' ).forEach( ( wrap ) => {
		if ( SITE.sha256 ) {
			$( '[data-sha]', wrap ).textContent = SITE.sha256;
		} else {
			wrap.remove();
		}
	} );
	$$( 'a[data-download]' ).forEach( ( a ) => {
		if ( a.getAttribute( 'href' ) === '#' ) {
			a.href = download;
		}
	} );
	$$( 'a[data-releases]' ).forEach( ( a ) => ( a.href = SITE.repo + '/releases' ) );
	$$( '[data-year]' ).forEach( ( el ) => ( el.textContent = new Date().getFullYear() ) );

	/* ---------- Contact channels ---------- */
	const channels = {
		issues: SITE.repo ? [ SITE.repo + '/issues', 'GitHub Issues' ] : null,
		email: SITE.email ? [ 'mailto:' + SITE.email, SITE.email ] : null,
		zalo: SITE.zalo ? [ 'https://zalo.me/' + SITE.zalo.replace( /\D/g, '' ), SITE.zalo ] : null,
	};
	$$( '[data-channel]' ).forEach( ( a ) => {
		const c = channels[ a.dataset.channel ];
		if ( ! c ) {
			a.hidden = true;
			return;
		}
		a.href = c[ 0 ];
		const label = $( '[data-channel-label]', a );
		if ( label ) {
			label.textContent = c[ 1 ];
		}
	} );

	/* ---------- Mobile nav ---------- */
	const nav = $( '.nav' );
	const toggle = $( '.nav__toggle' );
	toggle.addEventListener( 'click', () => {
		const open = nav.classList.toggle( 'is-open' );
		toggle.setAttribute( 'aria-expanded', String( open ) );
	} );
	$$( '.nav__menu a' ).forEach( ( a ) =>
		a.addEventListener( 'click', () => {
			nav.classList.remove( 'is-open' );
			toggle.setAttribute( 'aria-expanded', 'false' );
		} )
	);

	/* ---------- Screenshot tabs ---------- */
	const shot = $( '#shot' );
	const caption = $( '#shot-caption' );
	const tabs = $$( '.tabs [role="tab"]' );
	function select( tab ) {
		tabs.forEach( ( t ) => t.setAttribute( 'aria-selected', String( t === tab ) ) );
		shot.style.opacity = '.3';
		const img = new Image();
		img.onload = () => {
			shot.src = img.src;
			shot.alt = tab.dataset.caption;
			shot.style.opacity = '1';
		};
		img.src = 'assets/img/' + tab.dataset.shot + '.jpg';
		caption.textContent = tab.dataset.caption;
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
	const box = $( '.lightbox' );
	const boxImg = $( 'img', box );
	let opener = null;
	function openBox( src, alt ) {
		opener = document.activeElement;
		boxImg.src = src;
		boxImg.alt = alt;
		box.hidden = false;
		document.documentElement.style.overflow = 'hidden';
		$( '.lightbox__close' ).focus();
	}
	function closeBox() {
		box.hidden = true;
		document.documentElement.style.overflow = '';
		if ( opener ) {
			opener.focus();
		}
	}
	$( '.shot__zoom' ).addEventListener( 'click', () => openBox( shot.src, shot.alt ) );
	$$( '.hero__media img' ).forEach( ( img ) => {
		img.style.cursor = 'zoom-in';
		img.addEventListener( 'click', () => openBox( img.src, img.alt ) );
	} );
	box.addEventListener( 'click', ( e ) => {
		if ( e.target === box || e.target.closest( '.lightbox__close' ) ) {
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
		wrap.hidden = true;
		$( '.contact' ).style.gridTemplateColumns = '1fr';
		return;
	}
	const form = $( 'form', wrap );
	const msg = $( '.form-msg', form );
	const loadedAt = Date.now();
	form.addEventListener( 'submit', ( e ) => {
		e.preventDefault();
		const email = form.email.value.trim();
		const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test( email );
		form.email.setAttribute( 'aria-invalid', String( ! okEmail ) );
		msg.className = 'form-msg';
		if ( ! okEmail ) {
			msg.textContent = 'Email chưa đúng.';
			msg.classList.add( 'is-error' );
			form.email.focus();
			return;
		}
		if ( ! form.consent.checked ) {
			msg.textContent = 'Vui lòng tick đồng ý nhận email.';
			msg.classList.add( 'is-error' );
			return;
		}
		if ( form.website.value || Date.now() - loadedAt < 1500 ) {
			msg.textContent = 'Cảm ơn bạn!';
			msg.classList.add( 'is-ok' );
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
				msg.textContent = '🎉 Đăng ký thành công! Bạn sẽ nhận tin khi có bản mới.';
				msg.classList.add( 'is-ok' );
			} )
			.catch( () => {
				msg.textContent = 'Có lỗi mạng, vui lòng thử lại.';
				msg.classList.add( 'is-error' );
			} )
			.finally( () => ( btn.disabled = false ) );
	} );
} )();
