/**
 * Quick Landing – product site.
 *
 * ▼ Everything you may need to edit is in SITE. Empty values hide the matching
 *   contact channel / newsletter form, so the page never shows placeholder data.
 */
const SITE = {
	version: '0.2.0',
	size: '160 KB',
	sha256: '5b0c593344294d22db804d6f636d555f88dc698b2274a0c50c339a8865603773',
	// Public repository that hosts this site + the release zips.
	repo: 'https://github.com/tuan2099/quick-landing-plugin',
	email: 'hello@agilesoft.vn',
	zalo: '0948593362', // số điện thoại Zalo
	// Google Apps Script web-app URL that appends newsletter sign-ups to a Sheet (see README).
	newsletterUrl: '',
};

( function () {
	const $ = ( s, root = document ) => root.querySelector( s );
	const $$ = ( s, root = document ) => Array.from( root.querySelectorAll( s ) );

	// Local preview only (localhost / file): ?zalo=…&email=… fills contact data without editing SITE.
	if ( /^(localhost|127\.0\.0\.1)$/.test( location.hostname ) || location.protocol === 'file:' ) {
		const q = new URLSearchParams( location.search );
		SITE.zalo = q.get( 'zalo' ) || SITE.zalo;
		SITE.email = q.get( 'email' ) || SITE.email;
	}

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
	$$( '[data-year]' ).forEach( ( el ) => ( el.textContent = new Date().getFullYear() ) );

	/* ---------- Contact channels (hidden unless configured) ---------- */
	const channels = {
		// Bug reports go to email (customers are never sent to GitHub).
		bug: SITE.email
			? [
					'mailto:' +
						SITE.email +
						'?subject=' +
						encodeURIComponent( 'Báo lỗi Quick Landing' ) +
						'&body=' +
						encodeURIComponent(
							'Phiên bản Quick Landing: \nPhiên bản WordPress / PHP: \nTheme đang dùng: \nWebsite: \n\nMô tả lỗi và các bước tái hiện:\n\n'
						),
					'',
			  ]
			: null,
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

	/* ---------- Plan "ask for a quote" buttons ---------- */
	$$( '[data-quote]' ).forEach( ( box ) => {
		const plan = box.dataset.quote;
		const zalo = $( '[data-quote-zalo]', box );
		const mail = $( '[data-quote-email]', box );
		if ( SITE.zalo ) {
			zalo.href = 'https://zalo.me/' + SITE.zalo.replace( /\D/g, '' );
			zalo.hidden = false;
		}
		if ( SITE.email ) {
			mail.href =
				'mailto:' +
				SITE.email +
				'?subject=' +
				encodeURIComponent( 'Báo giá Quick Landing ' + plan ) +
				'&body=' +
				encodeURIComponent( 'Chào bạn,\n\nMình muốn nhận báo giá gói ' + plan + ' cho website: \n\nCảm ơn bạn!' );
			mail.hidden = false;
		}
		if ( ! SITE.zalo && ! SITE.email ) {
			box.insertAdjacentHTML( 'beforeend', '<p class="text-center text-body-sm text-secondary">Thông tin liên hệ đang được cập nhật.</p>' );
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
